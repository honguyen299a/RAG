export const authInterceptor = (request, next) => {
    const token = sessionStorage.getItem('admin_access_token');
    if (!token)
        return next(request);
    return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
