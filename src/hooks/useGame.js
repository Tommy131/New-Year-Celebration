import { useState, useEffect, useCallback } from 'react';
import { socket } from '../services/socket';

export const useGame = (isLoggedIn) => {
    const [gameState, setGameState] = useState({
        state: 'IDLE',
        playerCount: 0,
        minPlayers: 10,
        currentTurn: null,
        lastIdiom: '',
        turnTime: 30
    });

    const [gamePlayers, setGamePlayers] = useState([]);
    const [winner, setWinner] = useState(null);
    const [invitation, setInvitation] = useState(null);
    const [isJoined, setIsJoined] = useState(false);
    const [challengeInfo, setChallengeInfo] = useState(null);

    useEffect(() => {
        if (!isLoggedIn) return;

        const handleGameState = (data) => {
            setGameState(data);
            if (data.state === 'IDLE') {
                setIsJoined(false);
                setInvitation(null);
                setChallengeInfo(null);
            } else {
                // Persistent join state check by USERNAME (simpler)
                const savedAuth = localStorage.getItem('userAuth');
                if (savedAuth && (data.activeParticipantUsernames || data.activeParticipants)) { // Fallback to uuid logic if needed but username is safer here
                  try {
                    const parsed = JSON.parse(savedAuth);
                    const currentUsername = parsed.username; // userAuth has username

                    if (currentUsername && data.activeParticipantUsernames) {
                        setIsJoined(data.activeParticipantUsernames.includes(currentUsername));
                    } else if (data.activeParticipants && parsed.uuid) {
                        // Just in case we ever add uuid to local storage
                        setIsJoined(data.activeParticipants.includes(parsed.uuid));
                    }
                  } catch(e) {}
                }

                // Sync challenge info for reconnection
                if (data.currentChallenge) {
                    setChallengeInfo(data.currentChallenge);
                }
            }
        };

        const handleInvite = (data) => setInvitation(data);
        const handleStarted = (data) => {
            setGamePlayers(data.players);
            setInvitation(null);
            setWinner(null);
        };
        const handleEnded = (data) => {
            setWinner(data.winner);
            setChallengeInfo(null);
        };
        const handleCancelled = () => {
            setInvitation(null);
            setIsJoined(false);
        };
        const handleChallenge = (data) => setChallengeInfo(data);
        const handlePenalty = (data) => {
             // Handle penalty notification if needed (App level)
        };

        socket.on('idiom_game_state', handleGameState);
        socket.on('idiom_game_invite', handleInvite);
        socket.on('idiom_game_started', handleStarted);
        socket.on('idiom_game_ended', handleEnded);
        socket.on('idiom_game_cancelled', handleCancelled);
        socket.on('idiom_game_challenge_started', handleChallenge);
        socket.on('idiom_game_penalty', handlePenalty);

        return () => {
            socket.off('idiom_game_state');
            socket.off('idiom_game_invite');
            socket.off('idiom_game_started');
            socket.off('idiom_game_ended');
            socket.off('idiom_game_cancelled');
            socket.off('idiom_game_challenge_started');
            socket.off('idiom_game_penalty');
        };
    }, [isLoggedIn]);

    const clearWinner = useCallback(() => setWinner(null), []);

    const initiateGame = useCallback(() => {
        socket.emit('idiom_game_initiate');
        setIsJoined(true);
    }, []);

    const joinGame = useCallback(() => {
        socket.emit('idiom_game_join');
        setIsJoined(true);
    }, []);

    const submitIdiom = useCallback((idiom) => {
        socket.emit('idiom_game_submit', { idiom });
    }, []);

    const challenge = useCallback(() => {
        socket.emit('idiom_game_challenge');
    }, []);

    const vote = useCallback((agree) => {
        socket.emit('idiom_game_vote', { agree });
        setChallengeInfo(null);
    }, []);

    return {
        gameState,
        gamePlayers,
        winner,
        invitation,
        isJoined,
        challengeInfo,
        setWinner,
        clearWinner,
        initiateGame,
        joinGame,
        submitIdiom,
        challenge,
        vote
    };
};
