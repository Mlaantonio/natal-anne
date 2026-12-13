#!/bin/bash

# Pega o PIN passado no terminal ou usa 966189 como padrão se nada for digitado
PIN=${1:-966189}
URL="http://sarados-two.vercel.app/jogar?pin=$PIN"
QTD_JOGADORES=6
PIDS=()

echo "Iniciando $QTD_JOGADORES jogadores na sala $PIN ($URL)..."

for i in $(seq 1 $QTD_JOGADORES); do
  DIR="/tmp/jogador_$i"
  rm -rf "$DIR"
  
  google-chrome \
    --user-data-dir="$DIR" \
    --no-first-run \
    --no-default-browser-check \
    --window-size=480,720 \
    "$URL" > /dev/null 2>&1 &
    
  PIDS+=($!)
  sleep 0.4
done

echo ""
echo "6 jogadores conectados em $URL!"
read -p "Pressione [ENTER] aqui no terminal para fechar todos os navegadores e limpar os dados..."

for pid in "${PIDS[@]}"; do
  kill "$pid" 2>/dev/null
done

rm -rf /tmp/jogador_*
echo "Teste finalizado e arquivos temporários removidos."