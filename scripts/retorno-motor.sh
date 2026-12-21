#!/usr/bin/env bash
set -eu
mkdir -p retorno/lotes
run_case(){
 local label=$1
 shift
 if grep -qx "$label 0" retorno/motor.txt 2>/dev/null && test -s "retorno/$label.txt";then return;fi
 local status=0
 "$@" >"retorno/$label.txt" 2>&1 || status=$?
 echo "$label $status" >>retorno/motor.txt
}
run_case progressivo node scripts/radar-regression.mjs 0 6 9405824 true live
run_case full node scripts/radar-regression.mjs 0 6 9234117 true
run_case transicoes node scripts/transicoes.mjs 7831451 30
for seed in 723580 98193 121217;do
 for i in {0..5};do run_case bloco-$seed-$i env PRESS_SEED=$seed node scripts/duelos-dirigidos.mjs bloco "$i";done
done
for i in {0..5};do run_case expulsao-$i env RED_PAIR=defesa node scripts/duelos-dirigidos.mjs bloco "$i";done
for i in {0..11};do run_case corrida-$i node scripts/duelos-dirigidos.mjs decoy "$i";done
