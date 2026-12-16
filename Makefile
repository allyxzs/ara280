.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara280 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara280 demo

grafico:
	./bin/ara280 grafico assets/grafico.svg

serve:
	./bin/ara280 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara280 grafico /tmp/grafico-280.svg
	diff assets/grafico.svg /tmp/grafico-280.svg
	./bin/ara280 demo > /dev/null
	./bin/ara280 analisar exemplo/rede.json > /dev/null

clean:
	rm -rf node_modules dist
