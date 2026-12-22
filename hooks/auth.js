"use client";

import { createContext, useContext, useEffect, useReducer } from "react";

const AuthContext = createContext();

const initialState = { isAuth: false, user: {} };

const reducer = (state, { type, payload }) => {
  const { user } = payload || {};
  switch (type) {
    case "LOGIN":
      return { ...state, isAuth: true, user };
    case "LOGOUT":
      return initialState;
    case "SET_PROFILE":
      return { ...state, user };
    default:
      return state;
  }
};

export function Auth({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const userVerify = async () => {
    try {
      const resposne = await fetch("/api/auth");
      const data = await resposne.json();
      if (data.success === true) {
        dispatch({ type: "LOGIN", payload: { user: data.user } });
      }
    } catch (error) {
      console.error("Error verifying user:", error);
    }
  };

  useEffect(() => {
    userVerify();
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, dispatch, userVerify }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);