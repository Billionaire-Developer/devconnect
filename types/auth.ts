export type AuthFormState = {
  status: "idle" | "error" | "success";
  message: string;
  fieldErrors?: Partial<
    Record<"email" | "password" | "confirmPassword" | "role", string>
  >;
};

export const initialAuthFormState: AuthFormState = {
  status: "idle",
  message: "",
};
