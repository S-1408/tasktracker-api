import z from "zod";
import bcrypt from "bcrypt";
import { loginSchema, registerSchema } from "../validator/authValidator.js";
import { prisma } from "../../db.js";
import { Prisma } from "../../../generated/prisma/client.js";
import { generateToken } from "../../utils/generateToken.js";

const registerHandler = async (req, res) => {
  // validate the request body using Zod schema
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    return res
      .status(400)
      .json({ errors: z.flattenError(result.error).fieldErrors }); //flattenError is a method provided by Zod that takes a ZodError object and flattens it into a more user-friendly format.
  }
  const { name, email, password } = result.data; // use the cleaned and validated data from result.data instead of req.body

  // check if the user already exists - by email, since email is the unique field in the schema
  const existingUser = await prisma.user.findUnique({ where: { email } });
  // if found return a status code of 409 (Conflict) along with an error message indicating that the user is already registered.
  if (existingUser) {
    return res.status(409).json({ message: "User already registered" });
  }

  // hash only after the duplicate check - bcrypt is deliberately slow. hash() generates the salt itself (10 rounds)
  const passwordHash = await bcrypt.hash(password, 10);

  // if not found- create a new user and return a status code of 201 (Created) along with a success message and the newly created user object.
  try {
    const newUser = await prisma.user.create({
      data: { name, email, passwordHash },
      select: { id: true, name: true, email: true, createdAt: true }, // never send passwordHash back
    });
    generateToken(newUser.id, res); // generate a JWT token and set it in the httpOnly cookie
    return res.status(201).json({
      status: "success",
      data: {
        user: newUser,
      },
    });
  } catch (err) {
    // P2002 = unique constraint failed (two signups with the same email at the same time)
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return res.status(409).json({ message: "User already registered" });
    }
    throw err; // Express 5 forwards async errors to the error handler
  }
};
const loginHandler = async (req, res) => {
  // const { email, password } = req.body;
  // validate the request body using Zod schema
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    return res
      .status(400)
      .json({ errors: z.flattenError(result.error).fieldErrors });
  }
  // use the cleaned and validated data from result.data instead of req.body
  const { email, password } = result.data;

  // check if user exist by email
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  // if user exist
  //  - comaprare the password with hashed password stored in the database using bcrypt.compare()
  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  // if password match
  // generate a jwt token and set it in the httpOnly cookies using generateToken()
  generateToken(user.id, res);
  // return a status code of 200 (OK) along with a success message and the user object.
  return res.status(200).json({
    status: "success",
    data: {
      user: {
        id: user.id,
        name: user.name,
      },
    },
  });
};
const logoutHandler = async (req, res) => {};
export { loginHandler, registerHandler, logoutHandler };
