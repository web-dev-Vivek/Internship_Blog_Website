import { SignIn } from '@clerk/clerk-react';

function Login() {
  return (
    <div className="flex justify-center items-center w-full py-4">
      <SignIn routing="hash" />
    </div>
  );
}

export default Login;
