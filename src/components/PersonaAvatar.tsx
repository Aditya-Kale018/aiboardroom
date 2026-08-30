import type { Persona } from '../types'

type PersonaAvatarProps = {
  persona: Pick<Persona, 'id' | 'role'>
  className?: string
  labelled?: boolean
}

export function PersonaAvatar({ persona, className = '', labelled = false }: PersonaAvatarProps) {
  return (
    <span
      className={`persona-avatar persona-avatar--${persona.id}${className ? ` ${className}` : ''}`}
      role={labelled ? 'img' : undefined}
      aria-label={labelled ? `${persona.role} avatar` : undefined}
      aria-hidden={labelled ? undefined : true}
    />
  )
}
