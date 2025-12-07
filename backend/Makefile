.PHONY: lint test coverage

lint:
	ruff check app

test:
	pytest -q

coverage:
	coverage run -m pytest && coverage report

