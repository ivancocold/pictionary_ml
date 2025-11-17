import React from 'react';
import {Navigate, Route, Routes} from 'react-router-dom';
import Logo from './components/./Logo/Logo';
import LoginPage from './pages/Login/LoginPage';
import CreateAccountPage from './pages/CreateAccount/CreateAccountPage';
import DrawingPage from './pages/Drawings/Drawing/DrawingPage';
import ChronoDrawingPage from './pages/Drawings/ChronoDrawing/ChronoDrawingPage';
import ProfilePage from './pages/Profile/ProfilePage';
import DashboardUserPage from './pages/Dashboards/User/DashboardUserPage';
import DashboardModelPage from './pages/Dashboards/Model/DashboardModelPage';
import './App.css';
import {AuthProvider} from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute/PrivateRoute';

export default function App() {
    return (
        <AuthProvider>
            <div className="app">
                <Routes>
                    {/* LoginPage */}
                    <Route path="/" element={<Navigate to="/login" replace/>}/>
                    <Route
                        path="/login"
                        element={
                            <>
                                <div className="card logo-card">
                                    <Logo/>
                                </div>
                                <div className="card login-card">
                                    <LoginPage/>
                                </div>
                            </>
                        }
                    />

                    {/* Create Account Page */}
                    <Route
                        path="/create-account"
                        element={
                            <div className="card create-card">
                                <CreateAccountPage/>
                                <div className="card logo-card-account">
                                    <Logo/>
                                </div>
                            </div>
                        }
                    />
                    {/* DrawingPage */}
                    <Route
                        path="/draw"
                        element={
                            <PrivateRoute>
                                <DrawingPage/>
                            </PrivateRoute>
                        }
                    />

                    {/* New route for chrono mode */}
                    <Route
                        path="/draw/chrono"
                        element={
                            <PrivateRoute>
                                <ChronoDrawingPage/>
                            </PrivateRoute>
                        }
                    />

                    {/* Profile page */}
                    <Route
                        path="/profile"
                        element={
                            <PrivateRoute>
                                <ProfilePage/>
                            </PrivateRoute>
                        }
                    />

                    {/* User and model dashboards */}
                    <Route
                        path="/dashboard/user"
                        element={
                            <PrivateRoute>
                                <DashboardUserPage/>
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/dashboard/model"
                        element={
                            <PrivateRoute>
                                <DashboardModelPage/>
                            </PrivateRoute>
                        }
                    />

                </Routes>
            </div>
        </AuthProvider>
    );
}

