import axios from 'axios';
import type { Dispatch, UnknownAction } from '@reduxjs/toolkit';
import { showLoader, hideLoader } from '../redux/slice/loaderSlice';
import { setLogin } from '../redux/slice/authSlice';
import { setError } from '../redux/slice/errorSlice';
import { checkExpTime, convertObjectToUrl } from '../utils/apiUtils';
import { store } from '../redux/store';
import axiosRetry from 'axios-retry';


const instance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
    timeout: 10000,
});

axiosRetry(instance, {
    retries: 3,                    
    retryDelay: (retryCount) => {
        return retryCount * 1000;     
    },
    retryCondition: (error) => {
    
        return axiosRetry.isNetworkOrIdempotentRequestError(error) || error.code === 'ECONNABORTED';
    },
});

let apiCallCount = 0;

const handlePreRequest = (dispatch: Dispatch<UnknownAction>, requireAuth: boolean) => {
    
    if (!navigator.onLine) {
        dispatch(setError({ isError: false, errorMessage: "" }));
        setTimeout(() => {
            dispatch(setError({ isError: true, errorMessage: "🤦‍♂️ You are offline, Plzz turn on Data" }));
        }, 0);
        return false;
    }

    
    if (requireAuth) {
        const isExpire = checkExpTime();
        if (isExpire) {
            localStorage.clear();
            dispatch(setLogin({ islogin: false }));
            return false;
        }
    }

    return true;
};


const manageLoader = (dispatch: Dispatch<UnknownAction>, action: 'start' | 'stop') => {
    if (action === 'start') {
        apiCallCount++;
        dispatch(showLoader());
    } else {
        apiCallCount--;
        if (apiCallCount <= 0) {
            apiCallCount = 0;
            dispatch(hideLoader());
        }
    }
};

const handleError = (error: any, dispatch: Dispatch<UnknownAction>) => {
    manageLoader(dispatch, 'stop');
    
    let errorMessage = "Something went wrong";

    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        errorMessage = "Request Timed Out "
    } 
    else if (error.response) {
        errorMessage = error.response.data?.Error || error.response.data?.error || error.response.data?.message || errorMessage;
        
        if (error.response.status === 401) {
            localStorage.clear();
            store.dispatch(setLogin({ islogin: false }));
            errorMessage = "Session is Expired. Please Login Again..";
        }
    } 
    else if (error.message) {
        errorMessage = error.message;
    }
    store.dispatch(setError({ isError: true, errorMessage }));
    
    return Promise.reject(error);
};


const getHeaders = (requireAuth: boolean) => {
    const headers: any = { 'Content-Type': 'application/json' };
    
    if (requireAuth) {
        const token = localStorage.getItem("token");
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
    }
    
    return headers;
};

// define api method-----

export async function get<T>(
    dispatch: Dispatch<UnknownAction>,
    url: string,
    input?: any,
    requireAuth: boolean = true,
    path?: string
): Promise<T> {
    if (!handlePreRequest(dispatch, requireAuth)) return Promise.reject({ isError: true, errorMessage: "Validation failed" });

    manageLoader(dispatch, 'start');
    
    let finalUrl = path ? `${url}/${path}` : url;
    finalUrl += convertObjectToUrl(input);

    return instance.get(finalUrl, { headers: getHeaders(requireAuth) })
        .then(result => {
            manageLoader(dispatch, 'stop');
            return result.data;
        })
        .catch(error => handleError(error, dispatch));
}

export async function post<T>(
    dispatch: Dispatch<UnknownAction>,
    url: string,
    data: any,
    requireAuth: boolean = true
): Promise<T> {
    if (!handlePreRequest(dispatch, requireAuth)) return Promise.reject({ isError: true, errorMessage: "Validation failed" });

    manageLoader(dispatch, 'start');

    return instance.post(url, data, { headers: getHeaders(requireAuth) })
        .then(result => {
            manageLoader(dispatch, 'stop');
            return result.data;
        })
        .catch(error => handleError(error, dispatch));
}

export async function put<T>(
    dispatch: Dispatch<UnknownAction>,
    url: string,
    data: any,
    requireAuth: boolean = true
): Promise<T> {
    if (!handlePreRequest(dispatch, requireAuth)) return Promise.reject({ isError: true, errorMessage: "Validation failed" });

    manageLoader(dispatch, 'start');

    return instance.put(url, data, { headers: getHeaders(requireAuth) })
        .then(result => {
            manageLoader(dispatch, 'stop');
            return result.data;
        })
        .catch(error => handleError(error, dispatch));
}

// For JSON PATCH requests
export async function patch<T>(
    dispatch: Dispatch<UnknownAction>,
    url: string,
    data: any,
    requireAuth: boolean = true
): Promise<T> {
    if (!handlePreRequest(dispatch, requireAuth)) return Promise.reject({ isError: true, errorMessage: "Validation failed" });

    manageLoader(dispatch, 'start');

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (requireAuth) {
        const token = localStorage.getItem("token");
        if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    return instance.patch(url, data, { headers })
        .then(result => {
            manageLoader(dispatch, 'stop');
            return result.data;
        })
        .catch(error => handleError(error, dispatch));
}

export async function del<T>(
    dispatch: Dispatch<UnknownAction>,
    url: string,
    requireAuth: boolean = true
): Promise<T> {
    if (!handlePreRequest(dispatch, requireAuth)) return Promise.reject({ isError: true, errorMessage: "Validation failed" });

    manageLoader(dispatch, 'start');

    return instance.delete(url, { headers: getHeaders(requireAuth) })
        .then(result => {
            manageLoader(dispatch, 'stop');
            return result.data;
        })
        .catch(error => handleError(error, dispatch));
}

export async function postForm<T>(
    dispatch: Dispatch<UnknownAction>,
    url: string,
    data: FormData,
    requireAuth: boolean = true
): Promise<T> {
    if (!handlePreRequest(dispatch, requireAuth)) return Promise.reject({ isError: true, errorMessage: "Validation failed" });

    manageLoader(dispatch, 'start');

    const headers: Record<string, string> = {};
    if (requireAuth) {
        const token = localStorage.getItem("token");
        if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    return instance.post(url, data, { headers })
        .then(result => {
            manageLoader(dispatch, 'stop');
            return result.data;
        })
        .catch(error => handleError(error, dispatch));
}

export async function putForm<T>(
    dispatch: Dispatch<UnknownAction>,
    url: string,
    data: FormData,
    requireAuth: boolean = true
): Promise<T> {
    if (!handlePreRequest(dispatch, requireAuth)) return Promise.reject({ isError: true, errorMessage: "Validation failed" });

    manageLoader(dispatch, 'start');

    const headers: Record<string, string> = {};
    if (requireAuth) {
        const token = localStorage.getItem("token");
        if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    return instance.put(url, data, { headers })
        .then(result => {
            manageLoader(dispatch, 'stop');
            return result.data;
        })
        .catch(error => handleError(error, dispatch));
}

export async function patchForm<T>(
    dispatch: Dispatch<UnknownAction>,
    url: string,
    data: FormData,
    requireAuth: boolean = true
): Promise<T> {
    if (!handlePreRequest(dispatch, requireAuth)) return Promise.reject({ isError: true, errorMessage: "Validation failed" });

    manageLoader(dispatch, 'start');

    const headers: Record<string, string> = {};
    if (requireAuth) {
        const token = localStorage.getItem("token");
        if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    return instance.patch(url, data, { headers })
        .then(result => {
            manageLoader(dispatch, 'stop');
            return result.data;
        })
        .catch(error => handleError(error, dispatch));
}

export async function getBlob(
    dispatch: Dispatch<UnknownAction>,
    url: string,
    requireAuth: boolean = true
): Promise<Blob> {
    if (!handlePreRequest(dispatch, requireAuth)) return Promise.reject({ isError: true, errorMessage: "Validation failed" });

    manageLoader(dispatch, 'start');

    const headers: Record<string, string> = {};
    if (requireAuth) {
        const token = localStorage.getItem("token");
        if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    // responseType: 'blob' is required for downloading files securely
    return instance.get(url, { headers, responseType: 'blob' })
        .then(result => {
            manageLoader(dispatch, 'stop');
            return result.data;
        })
        .catch(error => handleError(error, dispatch));
}

export default instance;