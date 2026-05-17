#!/bin/bash

set -e

echo "Running E2E tests..."
npx playwright test

echo "Running unit tests..."
ng test --watch=false --browsers=ChromeHeadless --code-coverage

echo "Test Verification complete. Push to 'main' to trigger automated deployment."