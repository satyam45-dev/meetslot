import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type HostAvatarProps = {
  name: string;
  imageUrl: string | null;
  className?: string;
};

const HostAvatar = ({ name, imageUrl, className }: HostAvatarProps) => {
  return (
    <Avatar className={className}>
      {imageUrl && <AvatarImage src={imageUrl} alt="" />}
      <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
};

export default HostAvatar;
