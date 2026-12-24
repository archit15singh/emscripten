#include <pthread.h>
#include <stdatomic.h>
static atomic_int finished;
static void *run(void *arg) {
  atomic_fetch_add(&finished, 1);
  return NULL;
}
int count(void) {return atomic_load(&finished);}
int start(void) {
  pthread_t thread;
  int err = pthread_create(&thread, NULL, run, NULL);
  return err ? err : pthread_detach(thread);
}
