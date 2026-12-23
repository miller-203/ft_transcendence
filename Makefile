.PHONY: up down restart re status logs clean

up:
	docker compose up --build -d

down:
	docker compose down

restart:
	docker compose restart

re: restart

status:
	docker compose ps

logs:
	docker compose logs -f

clean:
	docker compose down --remove-orphans
re:
	clean && up
