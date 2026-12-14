import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Button } from '../../atoms/Button'
import { Heading } from '../../atoms/Heading'
import { Icon } from '../../atoms/Icon'
import { PostThumbnail } from '../../atoms/PostThumbnail'
import { FormField } from '../../molecules/FormField'
import { TagInput } from '../../molecules/TagInput'
import { TextareaField } from '../../molecules/TextareaField'

export interface PostFormValues {
  title: string
  description: string
  code: string
  tags: string[]
  image: File | null
}

export interface PostFormProps {
  onSubmit: (values: PostFormValues) => Promise<void>
  onDiscard: () => void
}

/** Os mesmos limites da API. */
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_IMAGE_BYTES = 2 * 1024 * 1024

type FieldErrors = Partial<Record<'title' | 'description' | 'image', string>>

const empty: PostFormValues = { title: '', description: '', code: '', tags: [], image: null }

export function PostForm({ onSubmit, onDiscard }: PostFormProps) {
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  // Libera a prévia anterior ao trocar de imagem ou sair da tela.
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  const update = <K extends keyof PostFormValues>(key: K, value: PostFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setSubmitError('')
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const setImage = (image: File | null) => {
    update('image', image)
    setPreview(image && URL.createObjectURL(image))
  }

  const selectImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Permite escolher o mesmo arquivo de novo depois de removê-lo.
    event.target.value = ''
    if (!file) return
    if (!IMAGE_TYPES.includes(file.type)) return setErrors((prev) => ({ ...prev, image: 'Envie uma imagem PNG, JPG ou WebP.' }))
    if (file.size > MAX_IMAGE_BYTES) return setErrors((prev) => ({ ...prev, image: 'A imagem deve ter no máximo 2 MB.' }))
    setImage(file)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    if (!values.title.trim()) nextErrors.title = 'Informe o nome do projeto.'
    if (!values.description.trim()) nextErrors.description = 'Informe a descrição.'
    setErrors(nextErrors)
    setSubmitError('')
    if (Object.keys(nextErrors).length > 0) {
      const first = event.currentTarget.elements.namedItem(Object.keys(nextErrors)[0])
      if (first instanceof HTMLElement) first.focus()
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({ ...values, title: values.title.trim(), description: values.description.trim() })
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Não foi possível publicar.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-6 rounded-lg bg-surface p-4 md:grid-cols-2 md:p-6">
      <div className="flex min-w-0 flex-col items-stretch gap-2">
        <PostThumbnail src={preview} title={values.title || 'novo'} className="rounded-lg" />

        <input ref={fileInput} type="file" name="image" accept={IMAGE_TYPES.join(',')} hidden onChange={selectImage} data-testid="image-input" />
        <Button
          variant="ghost"
          className="border border-field text-field"
          aria-describedby={errors.image ? 'image-error' : undefined}
          onClick={() => fileInput.current?.click()}
          icon={<Icon name="upload" />}
        >
          Carregar imagem
        </Button>

        {values.image && (
          <div className="flex items-center gap-2 text-base text-field">
            <span className="min-w-0 wrap-anywhere">{values.image.name}</span>
            <button
              type="button"
              aria-label={`Remover imagem ${values.image.name}`}
              onClick={() => setImage(null)}
              className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded outline-none hover:text-offwhite focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Icon name="close" className="size-4" />
            </button>
          </div>
        )}
        {errors.image && (
          <p id="image-error" role="alert" className="text-sm text-danger">
            {errors.image}
          </p>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <Heading level={1}>Novo projeto</Heading>
        <FormField
          label="Nome do projeto"
          name="title"
          maxLength={120}
          value={values.title}
          error={errors.title}
          onChange={(e) => update('title', e.target.value)}
        />
        <TextareaField
          label="Descrição"
          name="description"
          rows={4}
          maxLength={2000}
          value={values.description}
          error={errors.description}
          onChange={(e) => update('description', e.target.value)}
        />
        <TextareaField
          label="Código (opcional)"
          name="code"
          rows={5}
          maxLength={20000}
          spellCheck={false}
          className="font-mono"
          value={values.code}
          onChange={(e) => update('code', e.target.value)}
        />
        <TagInput value={values.tags} onChange={(tags) => update('tags', tags)} />

        {submitError && (
          <p role="alert" className="text-sm text-danger">
            {submitError}
          </p>
        )}

        <div className="flex flex-col gap-4 sm:flex-row">
          <Button variant="outline" onClick={onDiscard} icon={<Icon name="delete" />}>
            Descartar
          </Button>
          <Button type="submit" disabled={submitting} icon={<Icon name="publish" />}>
            {submitting ? 'Publicando...' : 'Publicar'}
          </Button>
        </div>
      </div>
    </form>
  )
}
