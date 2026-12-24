set -eu
export EM_CONFIG=$PWD/config EM_CACHE=$PWD/cache
for n in default one; do
 set -- -pthread -sMODULARIZE -sEXPORT_NAME=makeApp -sEXPORTED_RUNTIME_METHODS=PThread -sEXPORTED_FUNCTIONS=_count,_start --no-entry
 if test "$n" = one; then set -- "$@" -sPTHREAD_POOL_SIZE=1; fi
 "$EMCC" worker.c "$@" -o "$n.js"
done
