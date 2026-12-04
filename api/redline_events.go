package handler

import (
	"encoding/json"
	"net/http"
	"sync"
	"time"

	"neon-redline/go_redline"
)

var (
	lbMu    sync.Mutex
	lbStore = go_redline.SeedLeaderboard()
)

// Handler is the Vercel Go 1.22 Serverless Function entrypoint for /api/redline_events.
func Handler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusNoContent)
		return
	}

	lbMu.Lock()
	defer lbMu.Unlock()

	if r.Method == http.MethodGet {
		ranked := go_redline.RankLeaderboard(append([]go_redline.LeaderboardEntry(nil), lbStore...))
		_ = json.NewEncoder(w).Encode(map[string]any{
			"ok":          true,
			"runtime":     "go-1.22-serverless",
			"leaderboard": ranked,
		})
		return
	}

	if r.Method == http.MethodPost {
		var incoming go_redline.LeaderboardEntry
		if err := json.NewDecoder(r.Body).Decode(&incoming); err != nil {
			w.WriteHeader(http.StatusBadRequest)
			_ = json.NewEncoder(w).Encode(map[string]any{"ok": false, "error": "invalid JSON payload"})
			return
		}

		report := go_redline.ValidateGhostPlausibility(incoming)
		if !report.Plausible {
			w.WriteHeader(http.StatusUnprocessableEntity)
			_ = json.NewEncoder(w).Encode(map[string]any{
				"ok":     false,
				"report": report,
			})
			return
		}

		if incoming.ID == "" {
			incoming.ID = "run-" + time.Now().UTC().Format("20060102150405")
		}
		if incoming.Driver == "" {
			incoming.Driver = "NIGHT_RUNNER"
		}
		incoming.Elo = go_redline.ComputeEloDelta(incoming.Elo, 1700, true)
		incoming.Verified = true
		incoming.CreatedAt = time.Now().UTC().Format(time.RFC3339)

		lbStore = append([]go_redline.LeaderboardEntry{incoming}, lbStore...)
		if len(lbStore) > 50 {
			lbStore = lbStore[:50]
		}

		ranked := go_redline.RankLeaderboard(append([]go_redline.LeaderboardEntry(nil), lbStore...))
		_ = json.NewEncoder(w).Encode(map[string]any{
			"ok":          true,
			"plausible":   true,
			"report":      report,
			"entry":       incoming,
			"leaderboard": ranked,
		})
		return
	}

	w.WriteHeader(http.StatusMethodNotAllowed)
	_ = json.NewEncoder(w).Encode(map[string]any{"ok": false, "error": "method not allowed"})
}
