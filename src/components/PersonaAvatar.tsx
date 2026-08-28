import type { Persona } from '../types'

type PersonaAvatarProps = {
  persona: Pick<Persona, 'id' | 'role'>
  className?: string
  labelled?: boolean
}

type AvatarStyle = {
  skin: string
  hair: string
  hairStyle: 'short' | 'bob' | 'crop' | 'waves' | 'taper' | 'side' | 'pixie' | 'afro'
  glasses?: boolean
}

const avatarStyles: Record<string, AvatarStyle> = {
  cto: { skin: '#815037', hair: '#171717', hairStyle: 'short', glasses: true },
  cfo: { skin: '#e3ad84', hair: '#1d1b1a', hairStyle: 'bob' },
  gc: { skin: '#a96743', hair: '#171717', hairStyle: 'crop' },
  cmo: { skin: '#c98258', hair: '#3b261f', hairStyle: 'waves' },
  cos: { skin: '#b87850', hair: '#1c1918', hairStyle: 'taper' },
  ds: { skin: '#d9a27d', hair: '#171717', hairStyle: 'side', glasses: true },
  sec: { skin: '#e2b08d', hair: '#a7a7a2', hairStyle: 'pixie' },
  people: { skin: '#74442f', hair: '#171717', hairStyle: 'afro' },
}

function Hair({ style, color }: { style: AvatarStyle['hairStyle']; color: string }) {
  if (style === 'bob') {
    return <path d="M17 29V20C17 10 23 6 32 6s15 5 15 15v21l-6-5V20c-3-1-7-4-9-7-2 4-6 6-11 7v17l-4 5V29Z" fill={color} />
  }
  if (style === 'crop') {
    return <path d="M18 21c1-10 7-15 16-15 8 0 13 5 14 13-4-3-7-5-10-7-4 5-10 8-20 9Z" fill={color} />
  }
  if (style === 'waves') {
    return <path d="M15 31c0-4 2-7 4-9-2-7 3-16 12-16 8-3 17 3 17 12 3 3 3 8 1 12v13l-6-6V20c-5 0-9-3-12-7-1 5-5 8-10 10v14l-6 6V31Z" fill={color} />
  }
  if (style === 'taper') {
    return <path d="M18 20c2-10 8-14 16-14 7 0 12 4 14 12-6-1-10-3-13-6-4 4-9 7-17 8Z" fill={color} />
  }
  if (style === 'side') {
    return <path d="M18 22c0-10 7-16 16-16 7 0 12 4 14 10-8-2-13-1-18 3-4 3-8 4-12 3Z" fill={color} />
  }
  if (style === 'pixie') {
    return <path d="M18 23c-1-9 5-17 15-17 7 0 12 3 15 9-4-1-7-1-10 0 2 2 4 3 7 4-8 1-15 0-20-3-1 3-3 5-7 7Z" fill={color} />
  }
  if (style === 'afro') {
    return (
      <g fill={color}>
        <circle cx="20" cy="16" r="8" />
        <circle cx="27" cy="11" r="8" />
        <circle cx="36" cy="10" r="8" />
        <circle cx="44" cy="15" r="8" />
        <circle cx="17" cy="24" r="7" />
        <circle cx="47" cy="24" r="7" />
        <path d="M18 28V18h28v10c-5-3-9-8-12-13-4 5-9 9-16 13Z" />
      </g>
    )
  }
  return <path d="M18 21c0-10 6-15 15-15 9 0 15 5 15 15-5-2-10-5-14-9-4 4-9 7-16 9Z" fill={color} />
}

export function PersonaAvatar({ persona, className = '', labelled = false }: PersonaAvatarProps) {
  const style = avatarStyles[persona.id] ?? avatarStyles.cto

  return (
    <svg
      className={`persona-avatar persona-avatar--${persona.id}${className ? ` ${className}` : ''}`}
      viewBox="0 0 64 64"
      role={labelled ? 'img' : undefined}
      aria-label={labelled ? `${persona.role} avatar` : undefined}
      aria-hidden={labelled ? undefined : true}
    >
      <rect width="64" height="64" fill="#f1f1ef" />
      <path d="M7 64c1-11 10-17 25-17s24 6 25 17H7Z" fill="#12141f" />
      <path d="m25 50 7 9 7-9" fill="none" stroke="#b6f55a" strokeWidth="2" />
      <rect x="27" y="40" width="10" height="11" rx="4" fill={style.skin} />
      <circle cx="18.5" cy="29" r="3.5" fill={style.skin} />
      <circle cx="45.5" cy="29" r="3.5" fill={style.skin} />
      <rect x="19" y="10" width="26" height="36" rx="13" fill={style.skin} />
      <Hair style={style.hairStyle} color={style.hair} />
      <path d="M24 27h5M35 27h5" stroke="#242424" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="27" cy="29" r="1.25" fill="#12141f" />
      <circle cx="37" cy="29" r="1.25" fill="#12141f" />
      <path d="M32 30v5l2 1" fill="none" stroke="#242424" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M28 39c2.5 1.8 5.5 1.8 8 0" fill="none" stroke="#242424" strokeWidth="1.4" strokeLinecap="round" />
      {style.glasses ? (
        <g fill="none" stroke="#242424" strokeWidth="1.3">
          <rect x="21.5" y="25" width="10" height="8" rx="3" />
          <rect x="32.5" y="25" width="10" height="8" rx="3" />
          <path d="M31.5 28h1" />
        </g>
      ) : null}
    </svg>
  )
}
