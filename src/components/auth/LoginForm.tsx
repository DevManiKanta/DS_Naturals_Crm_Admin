// import React, { useState } from "react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Card, CardContent, CardHeader } from "@/components/ui/card";
// import { Loader2, Eye, EyeOff } from "lucide-react";
// import { useNavigate, Link } from "react-router-dom";
// import { IMAGES } from "../../assets/IMAGES";
// import toast, { Toaster } from "react-hot-toast";
// import { useAuth } from "../contexts/AuthContext";

// export const LoginForm = () => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);

//   const navigate = useNavigate();
//   const { login } = useAuth();

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setIsLoading(true);
//     try {
//       const user = await login(username.trim(), password); 
//       toast.success("Login successful");
//       if (user) {
//         setTimeout(() => {
//           navigate("/dashboard", { replace: true });
//         }, 1000);
//       } else {
//         navigate("/", { replace: true });
//       }
//     } catch (err: any) {
//       toast.error(err?.message || "Login failed");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <>
//       <Toaster position="top-right" />
//       <div
//         className="min-h-screen flex items-center justify-end bg-cover bg-center relative"
//         style={{
//           backgroundImage: `url(${IMAGES.Bg_Image || "/images/retail-bg.jpg"})`,
//         }}
//       >
//         <div className="absolute inset-0 bg-black/50" />
//         <div className="relative z-10 w-full max-w-lg h-screen flex items-center p-6">
//           <Card className="w-full h-[650px] backdrop-blur-md bg-white flex flex-col justify-center">
//             <CardHeader className="text-center space-y-6">
//               <img
//                 src={IMAGES.Nutz}
//                 alt="Retail Logo"
//                 className="mx-auto w-25 h-20"
//               />
//             </CardHeader>
//                <h1>Login</h1>
//             <CardContent className="flex-grow flex flex-col justify-center">
//               <form onSubmit={handleSubmit} className="space-y-6">
//                 {/* Username input */}
//                 <div className="space-y-2">
//                   <Label htmlFor="username">Username</Label>
//                   <Input
//                     id="username"
//                     type="text"
//                     placeholder="Enter your username"
//                     value={username}
//                     onChange={(e) => setUsername(e.target.value)}
//                     required
//                     className="h-11"
//                   />
//                 </div>

//                 {/* Password input */}
//                 <div className="space-y-2">
//                   <Label htmlFor="password">Password</Label>
//                   <div className="relative">
//                     <Input
//                       id="password"
//                       type={showPassword ? "text" : "password"}
//                       placeholder="Enter your password"
//                       value={password}
//                       onChange={(e) => setPassword(e.target.value)}
//                       required
//                       className="h-11 pr-10"
//                     />
//                     <button
//                       type="button"
//                       onClick={() => setShowPassword((p) => !p)}
//                       className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
//                     >
//                       {showPassword ? (
//                         <EyeOff className="w-5 h-5" />
//                       ) : (
//                         <Eye className="w-5 h-5" />
//                       )}
//                     </button>
//                   </div>
//                 </div>

//                 <Button
//                   type="submit"
//                   variant="default"
//                   className="w-full h-11"
//                   disabled={isLoading}
//                 >
//                   {isLoading ? (
//                     <>
//                       <Loader2
//                         className="mr-2 h-4 w-4 animate-spin"
//                         style={{ color: "black" }}
//                       />
//                       Signing in...
//                     </>
//                   ) : (
//                     "Sign In"
//                   )}
//                 </Button>
//               </form>
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     </>
//   );
// };

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { IMAGES } from "../../assets/IMAGES";
import toast, { Toaster } from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";

export const LoginForm: React.FC = () => {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic trim to keep behavior consistent with original code
    const trimmedUsername = username.trim();

    setIsLoading(true);
    try {
      // call the provided login function from AuthContext
      const user = await login(trimmedUsername, password);

      toast.success("Login successful");

      // Maintain original navigation logic:
      // if user truthy → navigate to /dashboard after small delay (original used setTimeout)
      if (user) {
        setTimeout(() => {
          navigate("/dashboard", { replace: true });
        }, 1000);
      } else {
        // if login returned falsy, navigate to root as original code did
        navigate("/", { replace: true });
      }
    } catch (err: any) {
      // preserve original error toast behavior
      toast.error(err?.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-right" />
      <div
        className="min-h-screen flex items-center justify-end bg-cover bg-center relative"
        style={{
          backgroundImage: `url(${IMAGES.Bg_Image || "/images/retail-bg.jpg"})`,
        }}
      >
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 w-full max-w-lg h-screen flex items-center p-6">
          <Card className="w-full h-[650px] backdrop-blur-md bg-white flex flex-col justify-center">
            <CardHeader className="text-center space-y-6">
              <img
                src={IMAGES.Nutz}
                alt="Retail Logo"
                className="mx-auto"
                style={{width:"50%",height:"100%"}}
              />
            </CardHeader>

            <h1 className="text-2xl font-semibold text-center">Login</h1>

            <CardContent className="flex-grow flex flex-col justify-center">
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                {/* Username input */}
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    name="username"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="h-11"
                    autoFocus
                    aria-label="username"
                  />
                </div>

                {/* Password input */}
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-11 pr-10"
                      aria-label="password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      aria-pressed={showPassword}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="default"
                  className="w-full h-11"
                  disabled={isLoading}
                  aria-disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2
                        className="mr-2 h-4 w-4 animate-spin"
                        style={{ color: "black" }}
                      />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
                {/* Keep layout consistent but unobtrusive */}
                <div className="flex items-center justify-between text-sm">
                  {/* <Link to="/forgot-password" className="underline">
                    Forgot password?
                  </Link>
                  <Link to="/register" className="underline">
                    Create account
                  </Link> */}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};
export default LoginForm;



