import React from 'react';
import { LoginForm } from '../features/auth/LoginForm';
import { getSkyGradient } from '../../utils/time';
import { useSkySystem } from '../../hooks/app/useSkySystem';
import { useTime } from '../../hooks/useTime';

export const AuthPage = ({
    username, setUsername,
    password, setPassword,
    email, setEmail,
    userColor, setUserColor,
    handleLogin,
    handleRegister,
    errorMessage,
    setErrorMessage,
    isAuthenticating
}) => {
    const { localTime } = useTime();
    const { gradients } = useSkySystem(localTime);

    return (
        <LoginForm
            username={username}
            setUsername={setUsername}
            password={password}
            setPassword={setPassword}
            email={email}
            setEmail={setEmail}
            userColor={userColor}
            setUserColor={setUserColor}
            handleLogin={handleLogin}
            handleRegister={handleRegister}
            errorMessage={errorMessage}
            setErrorMessage={setErrorMessage}
            skyGradient={gradients.current || getSkyGradient(new Date())}
            isAuthenticating={isAuthenticating}
        />
    );
};
