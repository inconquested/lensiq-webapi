export class ApiError extends Error{
    constructor(
        public message: string, public statusCode: number, public retryAfterMs?: number) {
            super(message);
            this.name = "ApiError";
        }
}