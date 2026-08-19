#!/usr/bin/env bash
set -e

OUT_DIR=benchmarks/results
mkdir -p $OUT_DIR

echo "Running benchmarks..."

# 1) Data stream throughput test (producer simulation)
node examples/binary-stream/producer.js &
PRODUCER_PID=$!
sleep 1

# 2) Simple headless render simulation (placeholder)
START=$(date +%s%3N)
node -e "const t=Date.now(); while(Date.now()-t<2000){}; console.log('simulated render done')"
END=$(date +%s%3N)
ELAPSED=$((END-START))

echo "simulated_render_ms,$ELAPSED" > $OUT_DIR/summary.csv

# cleanup
kill $PRODUCER_PID || true

echo "Benchmarks complete. Results in $OUT_DIR"
