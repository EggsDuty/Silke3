import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { userSchema, userType } from '../types';

export const DjangoBackend = axios.create({
    baseURL: 'http://localhost:8000',
    withCredentials: true,
});

export async function login(email: string, password: string): Promise<boolean> {
    const response = await DjangoBackend.post('/api/token/', {
        email: email,
        password: password,
    });

    return response.data.success;
}

export async function logout(): Promise<boolean> {
    try {
        const response = await DjangoBackend.post('/api/logout/');
        return response.data.success;
    } catch {
        return false;
    }
}

export async function isUserAuthenticated(): Promise<userType | null> {
    let response = null;
    try {
        response = await DjangoBackend.get('/api/authenticated/');
    } catch {
        return null;
    }

    try {
        const user = userSchema.parse(response.data);
        return user;
    } catch (err) {
        console.log("zod error:");
        console.log(err);
        return null;
    }
}

DjangoBackend.interceptors.response.use(function (response) {
    // Nothing was wrong so we just return the response
    return response;
}, async function (error: AxiosError) {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // The access token was expired and we are not currently retrying this request, so we should refresh it
    if (error.response?.status == 401 && !originalRequest?._retry) {
        originalRequest._retry = true;
        try { // try refreshing the access token
            await axios.post('/api/api/token/refresh/', {}, {
                withCredentials: true,
            });

            return DjangoBackend(originalRequest);
        } catch (refreshError) { // refresh failed: the refresh token is expired and user should login again
            await DjangoBackend.post('/api/logout/');
            window.location.href = '/login';
            return Promise.reject(refreshError);
        }
    }

    return Promise.reject(error);
});
