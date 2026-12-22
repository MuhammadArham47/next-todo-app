import jwt from "jsonwebtoken";

const createToken = async (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET_KEY);
};

const verifyToken = async (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET_KEY);
  } catch (error) {
    return new Response(JSON.stringify({ message: "Unauthorized Access" }), { status: 401 });
  }
};

export { createToken, verifyToken };