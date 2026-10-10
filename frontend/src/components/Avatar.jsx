import './Avatar.css';

// Profile photo if the user has one, otherwise their initials.
const Avatar = ({ user, src, size = 36 }) => {
  const image = src ?? user?.profilePicture;
  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();

  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {image ? <img src={image} alt="" /> : initials || '?'}
    </span>
  );
};

export default Avatar;
