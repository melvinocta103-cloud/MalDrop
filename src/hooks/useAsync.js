// FILE: src/hooks/useAsync.js
import { useState, useCallback, useRef, useEffect } from 'react';

const useAsync = (asyncFn, deps = [], options = {}) => {
  const {
    immediate = true,
    onSuccess,
    onError,
    initialData = null,
  } = options;

  const [state, setState] = useState({
    status: 'idle',
    data: initialData,
    error: null,
  });

  const controllerRef = useRef(null);
  const mountedRef = useRef(true);
  const asyncFnRef = useRef(asyncFn);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    asyncFnRef.current = asyncFn;
  }, [asyncFn]);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (controllerRef.current) {
        controllerRef.current.abort();
      }
    };
  }, []);

  const execute = useCallback(async (...args) => {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }

    const controller = new AbortController();
    controllerRef.current = controller;

    if (mountedRef.current) {
      setState((prev) => ({
        status: 'loading',
        data: prev.data !== undefined ? prev.data : initialData,
        error: null,
      }));
    }

    try {
      const result = await asyncFnRef.current(controller.signal, ...args);

      if (!mountedRef.current || controller.signal.aborted) return;

      setState({ status: 'success', data: result, error: null });

      if (onSuccessRef.current) {
        onSuccessRef.current(result);
      }
    } catch (error) {
      if (error.name === 'AbortError') return;
      if (!mountedRef.current) return;

      setState({ status: 'error', data: initialData, error });

      if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    }
  }, [initialData]);

  const reset = useCallback(() => {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
    if (mountedRef.current) {
      setState({ status: 'idle', data: initialData, error: null });
    }
  }, [initialData]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return {
    data: state.data,
    error: state.error,
    status: state.status,
    isIdle: state.status === 'idle',
    isLoading: state.status === 'loading',
    isSuccess: state.status === 'success',
    isError: state.status === 'error',
    execute,
    reset,
  };
};

export default useAsync;
