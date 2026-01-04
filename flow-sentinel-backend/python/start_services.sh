#!/bin/bash
cd "$(dirname "$0")"

echo "启动 Flow Sentinel AI 推理服务..."

export PYTHONPATH="${PYTHONPATH}:$(pwd)"

python models/lightgbm_model.py &
LIGHTGBM_PID=$!
echo "LightGBM 服务已启动 (PID: $LIGHTGBM_PID)"

python models/dense_cnn_model.py &
DENSE_CNN_PID=$!
echo "Dense-CNN 服务已启动 (PID: $DENSE_CNN_PID)"

python models/msafen_model.py &
MSAFEN_PID=$!
echo "MSAFEN 服务已启动 (PID: $MSAFEN_PID)"

echo ""
echo "所有服务已启动："
echo "  - LightGBM: http://localhost:5001"
echo "  - Dense-CNN: http://localhost:5002"
echo "  - MSAFEN: http://localhost:5003"
echo ""
echo "按 Ctrl+C 停止所有服务"

trap "kill $LIGHTGBM_PID $DENSE_CNN_PID $MSAFEN_PID 2>/dev/null; exit" INT TERM

wait
