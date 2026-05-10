#!/bin/bash
set -e

IMAGE_NAME="moonrest-blog"
PORT=3000

echo "🔨 Building Docker image: $IMAGE_NAME"

docker build -t $IMAGE_NAME . --no-cache

echo ""
echo "✅ Build complete!"
echo ""
echo "🚀 Run the container:"
echo "   ./scripts/docker/run.sh"
echo ""
echo "   Or manually: docker run -d -p $PORT:$PORT $IMAGE_NAME"
