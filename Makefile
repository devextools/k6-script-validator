# Makefile
.PHONY: install lint test build build-image run dev clean docs

install:
	npm ci

lint:
	npm run lint

test:
	npm run test

test-coverage:
	npm run test:coverage

build:
	npm run build

build-image:
	docker build .

run: build
	npm start

dev:
	npm run dev

clean:
	rm -rf dist/ node_modules/

# Type checking
type-check:
	npm run type-check

# Development helpers
dev-test:
	npm run test:watch

# Generate API documentation
docs:
	npm run swagger:generate

# All checks (lint + test + build)
all: lint test build
