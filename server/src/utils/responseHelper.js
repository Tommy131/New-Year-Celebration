/**
 * Utility for standardized socket responses
 */
export const socketResponse = {
    /**
     * Send an error message to the socket
     */
    error: (socket, event, { message, code, details }) => {
        socket.emit(event, {
            success: false,
            message,
            code,
            ...details
        });
    },

    /**
     * Send a success message to the socket
     */
    success: (socket, event, data) => {
        socket.emit(event, {
            success: true,
            ...data
        });
    }
};
