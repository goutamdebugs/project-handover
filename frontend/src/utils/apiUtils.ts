export function convertObjectToUrl(input: any): string {
    if (!input) return "";
    const params = new URLSearchParams();
    for (const key in input) {
        if (input[key] !== undefined && input[key] !== null) {
            params.set(key, input[key]);
        }
    }
    const queryString = params.toString();
    return queryString ? `?${queryString}` : "";
}


export function checkExpTime(): boolean {
    const token = localStorage.getItem("token");
    if (!token) return true;

    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const currentTime = Math.floor(Date.now() / 1000);
        return payload.exp < currentTime;
    } catch (e) {
        return true;
    }
}