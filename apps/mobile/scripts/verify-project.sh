#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
echo "=== AthleteAid mobile project ==="
echo "Path: $ROOT"
echo ""
echo "Build stamp in source:"
grep BUILD_STAMP src/buildStamp.ts || true
echo ""
echo "Home screen title (expect Explore):"
grep -n "LargeTitle" app/index.tsx | head -3
echo ""
echo "Body viewer import (expect BodyWireframeViewer):"
grep BodyWireframeViewer src/components/BodyMapPicker.tsx || true
echo ""
echo "Wireframe asset:"
ls -la assets/wireframe-body.png 2>/dev/null || echo "MISSING assets/wireframe-body.png"
echo ""
echo "Start with: cd $ROOT && npx expo start -c"
