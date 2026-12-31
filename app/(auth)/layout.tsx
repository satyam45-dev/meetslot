const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex justify-center px-4 py-12 sm:py-20">{children}</div>
  );
};

export default AuthLayout;
