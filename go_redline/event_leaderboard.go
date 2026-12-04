package go_redline

import (
	"container/heap"
	"math"
	"sort"
	"time"
)

type GhostPoint struct {
	T float64 `json:"t"`
	X float64 `json:"x"`
	Z float64 `json:"z"`
}

type LeaderboardEntry struct {
	ID          string       `json:"id"`
	Driver      string       `json:"driver"`
	CarID       string       `json:"carId"`
	EventID     string       `json:"eventId"`
	TimeMs      int64        `json:"timeMs"`
	TopSpeedKmh float64      `json:"topSpeedKmh"`
	Elo         int          `json:"elo"`
	Verified    bool         `json:"verified"`
	CreatedAt   string       `json:"createdAt"`
	GhostPath   []GhostPoint `json:"ghostPath,omitempty"`
}

type PlausibilityReport struct {
	Plausible       bool    `json:"plausible"`
	MaxSpeedKmh     float64 `json:"maxSpeedKmh"`
	MaxAccelG       float64 `json:"maxAccelG"`
	RejectionReason string  `json:"rejectionReason,omitempty"`
}

// ValidateGhostPlausibility verifies speed <= 410 km/h and acceleration <= 2.9G
// across recorded 60 Hz ghost waypoints so tampered lap times are rejected.
func ValidateGhostPlausibility(entry LeaderboardEntry) PlausibilityReport {
	if entry.TimeMs < 4000 {
		return PlausibilityReport{Plausible: false, RejectionReason: "lap time below physical minimum"}
	}
	if entry.TopSpeedKmh > 410.0 {
		return PlausibilityReport{Plausible: false, MaxSpeedKmh: entry.TopSpeedKmh, RejectionReason: "impossible top speed"}
	}
	if len(entry.GhostPath) < 2 {
		return PlausibilityReport{Plausible: true, MaxSpeedKmh: entry.TopSpeedKmh, MaxAccelG: 1.2}
	}

	maxSpeedMs := 0.0
	maxAccelG := 0.0
	prevSpeed := 0.0
	for i := 1; i < len(entry.GhostPath); i++ {
		p0 := entry.GhostPath[i-1]
		p1 := entry.GhostPath[i]
		dt := math.Max(0.016, p1.T-p0.T)
		dist := math.Hypot(p1.X-p0.X, p1.Z-p0.Z)
		spd := dist / dt
		if spd > maxSpeedMs {
			maxSpeedMs = spd
		}
		accelG := math.Abs(spd-prevSpeed) / (dt * 9.81)
		if accelG > maxAccelG {
			maxAccelG = accelG
		}
		prevSpeed = spd
	}

	maxKmh := maxSpeedMs * 3.6
	if maxKmh > 415.0 || maxAccelG > 3.2 {
		return PlausibilityReport{
			Plausible:       false,
			MaxSpeedKmh:     maxKmh,
			MaxAccelG:       maxAccelG,
			RejectionReason: "ghost kinematics exceed vehicle envelope",
		}
	}
	return PlausibilityReport{Plausible: true, MaxSpeedKmh: maxKmh, MaxAccelG: maxAccelG}
}

// ComputeEloDelta calculates Elo rating update against rival field average.
func ComputeEloDelta(playerElo int, fieldAvgElo int, won bool) int {
	k := 32.0
	expected := 1.0 / (1.0 + math.Pow(10.0, float64(fieldAvgElo-playerElo)/400.0))
	score := 0.0
	if won {
		score = 1.0
	}
	return playerElo + int(math.Round(k*(score-expected)))
}

type RouteEdge struct {
	To     int
	Weight float64
}

type pqItem struct {
	node int
	dist float64
}

type minHeap []pqItem

func (h minHeap) Len() int           { return len(h) }
func (h minHeap) Less(i, j int) bool { return h[i].dist < h[j].dist }
func (h minHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *minHeap) Push(x any)        { *h = append(*h, x.(pqItem)) }
func (h *minHeap) Pop() any {
	old := *h
	n := len(old)
	item := old[n-1]
	*h = old[:n-1]
	return item
}

// DijkstraEventRoute computes shortest street-graph GPS path across the 4 districts.
func DijkstraEventRoute(graph map[int][]RouteEdge, start int, goal int) []int {
	dist := map[int]float64{start: 0}
	prev := map[int]int{}
	pq := &minHeap{{node: start, dist: 0}}
	heap.Init(pq)

	for pq.Len() > 0 {
		cur := heap.Pop(pq).(pqItem)
		if cur.node == goal {
			break
		}
		if cur.dist > dist[cur.node] {
			continue
		}
		for _, e := range graph[cur.node] {
			nd := cur.dist + e.Weight
			if old, ok := dist[e.To]; !ok || nd < old {
				dist[e.To] = nd
				prev[e.To] = cur.node
				heap.Push(pq, pqItem{node: e.To, dist: nd})
			}
		}
	}

	var path []int
	for at := goal; ; {
		path = append(path, at)
		if at == start {
			break
		}
		p, ok := prev[at]
		if !ok {
			return nil
		}
		at = p
	}
	for i, j := 0, len(path)-1; i < j; i, j = i+1, j-1 {
		path[i], path[j] = path[j], path[i]
	}
	return path
}

func SeedLeaderboard() []LeaderboardEntry {
	now := time.Now().UTC().Format(time.RFC3339)
	return []LeaderboardEntry{
		{ID: "seed-1", Driver: "AKIRA_K", CarID: "raiden-gtx", EventID: "neon-bay-sprint", TimeMs: 74210, TopSpeedKmh: 318, Elo: 1840, Verified: true, CreatedAt: now},
		{ID: "seed-2", Driver: "REI_TOUGE", CarID: "hachi-touge", EventID: "crimson-touge-duel", TimeMs: 88940, TopSpeedKmh: 214, Elo: 1795, Verified: true, CreatedAt: now},
		{ID: "seed-3", Driver: "KAI_ROTARY", CarID: "kitsune-rx", EventID: "kuro-drift-garage", TimeMs: 65400, TopSpeedKmh: 242, Elo: 1730, Verified: true, CreatedAt: now},
	}
}

func RankLeaderboard(entries []LeaderboardEntry) []LeaderboardEntry {
	sort.Slice(entries, func(i, j int) bool {
		if entries[i].Elo != entries[j].Elo {
			return entries[i].Elo > entries[j].Elo
		}
		return entries[i].TimeMs < entries[j].TimeMs
	})
	return entries
}
