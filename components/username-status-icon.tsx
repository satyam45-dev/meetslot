import { CircleCheck, CircleX, LoaderCircle } from "lucide-react";

type UsernameStatusIconProps = {
  isError: boolean;
  isFree: boolean;
  isChecking: boolean;
};

const UsernameStatusIcon = ({
  isError,
  isFree,
  isChecking,
}: UsernameStatusIconProps) => {
  if (isError) {
    return <CircleX aria-hidden="true" className="size-5 text-destructive" />;
  }
  if (isFree) {
    return <CircleCheck aria-hidden="true" className="size-5 text-green-700" />;
  }
  if (isChecking) {
    return (
      <LoaderCircle
        aria-hidden="true"
        className="size-5 animate-spin text-muted-foreground"
      />
    );
  }
  return null;
};

export default UsernameStatusIcon;
