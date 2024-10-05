#!/bin/bash

# Validation script for Kube Credential project
echo "🔍 Validating Kube Credential Project Setup"
echo "=========================================="

# Check project structure
echo "📁 Checking project structure..."

required_dirs=(
    "backend/issuance-service"
    "backend/verification-service"
    "frontend"
    "k8s"
)

for dir in "${required_dirs[@]}"; do
    if [ -d "$dir" ]; then
        echo "✅ $dir exists"
    else
        echo "❌ $dir missing"
        exit 1
    fi
done

# Check package.json files
echo ""
echo "📦 Checking package.json files..."

package_files=(
    "backend/issuance-service/package.json"
    "backend/verification-service/package.json"
    "frontend/package.json"
)

for file in "${package_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
        exit 1
    fi
done

# Check TypeScript files
echo ""
echo "🔧 Checking TypeScript configuration..."

ts_files=(
    "backend/issuance-service/tsconfig.json"
    "backend/verification-service/tsconfig.json"
    "frontend/tsconfig.json"
)

for file in "${ts_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
        exit 1
    fi
done

# Check Docker files
echo ""
echo "🐳 Checking Docker configuration..."

docker_files=(
    "backend/issuance-service/Dockerfile"
    "backend/verification-service/Dockerfile"
    "frontend/Dockerfile"
    "docker-compose.yml"
)

for file in "${docker_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
        exit 1
    fi
done

# Check Kubernetes manifests
echo ""
echo "☸️  Checking Kubernetes manifests..."

k8s_files=(
    "k8s/namespace.yaml"
    "k8s/configmap.yaml"
    "k8s/issuance-deployment.yaml"
    "k8s/verification-deployment.yaml"
    "k8s/frontend-deployment.yaml"
    "k8s/services.yaml"
    "k8s/ingress.yaml"
    "k8s/hpa.yaml"
    "k8s/kustomization.yaml"
)

for file in "${k8s_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
        exit 1
    fi
done

# Check test files
echo ""
echo "🧪 Checking test files..."

test_files=(
    "backend/issuance-service/tests/database.test.ts"
    "backend/issuance-service/tests/routes.test.ts"
    "backend/verification-service/tests/database.test.ts"
    "backend/verification-service/tests/routes.test.ts"
)

for file in "${test_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
        exit 1
    fi
done

# Check source files
echo ""
echo "💻 Checking source files..."

# Issuance service source files
issuance_files=(
    "backend/issuance-service/src/index.ts"
    "backend/issuance-service/src/routes.ts"
    "backend/issuance-service/src/database.ts"
    "backend/issuance-service/src/logger.ts"
    "backend/issuance-service/src/types.ts"
)

for file in "${issuance_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
        exit 1
    fi
done

# Verification service source files
verification_files=(
    "backend/verification-service/src/index.ts"
    "backend/verification-service/src/routes.ts"
    "backend/verification-service/src/database.ts"
    "backend/verification-service/src/logger.ts"
    "backend/verification-service/src/types.ts"
)

for file in "${verification_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
        exit 1
    fi
done

# Frontend source files
frontend_files=(
    "frontend/src/App.tsx"
    "frontend/src/main.tsx"
    "frontend/src/pages/Home.tsx"
    "frontend/src/pages/Issue.tsx"
    "frontend/src/pages/Verify.tsx"
    "frontend/src/components/Layout.tsx"
    "frontend/src/components/StatusIndicator.tsx"
    "frontend/src/utils/api.ts"
    "frontend/src/utils/config.ts"
    "frontend/src/types.ts"
)

for file in "${frontend_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
        exit 1
    fi
done

# Check documentation
echo ""
echo "📚 Checking documentation..."

if [ -f "README.md" ]; then
    echo "✅ README.md exists"
else
    echo "❌ README.md missing"
    exit 1
fi

if [ -f "Makefile" ]; then
    echo "✅ Makefile exists"
else
    echo "❌ Makefile missing"
    exit 1
fi

# Count total files
echo ""
echo "📊 Project Statistics:"
total_files=$(find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.json" -o -name "*.yaml" -o -name "*.yml" -o -name "Dockerfile" -o -name "*.md" \) | grep -v node_modules | wc -l)
echo "Total project files: $total_files"

# Count lines of code
echo ""
echo "📈 Lines of Code:"
ts_lines=$(find . -name "*.ts" -o -name "*.tsx" | grep -v node_modules | xargs wc -l 2>/dev/null | tail -1 | awk '{print $1}' || echo "0")
echo "TypeScript/TSX lines: $ts_lines"

js_lines=$(find . -name "*.js" | grep -v node_modules | xargs wc -l 2>/dev/null | tail -1 | awk '{print $1}' || echo "0")
echo "JavaScript lines: $js_lines"

yaml_lines=$(find . -name "*.yaml" -o -name "*.yml" | xargs wc -l 2>/dev/null | tail -1 | awk '{print $1}' || echo "0")
echo "YAML lines: $yaml_lines"

echo ""
echo "🎉 Project validation completed successfully!"
echo ""
echo "🚀 Next steps:"
echo "1. Install dependencies: make install"
echo "2. Run tests: make test"
echo "3. Build Docker images: make docker-build"
echo "4. Start services: make docker-up"
echo "5. Deploy to Kubernetes: make k8s-deploy"
echo ""
echo "📖 For detailed instructions, see README.md"
