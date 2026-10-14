import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProductThumb } from './ProductThumb'

describe('ProductThumb', () => {
  it('renders a lazy image when imageUrl exists', () => {
    const { container } = render(<ProductThumb name="Laptop" imageUrl="https://x.test/a.png" />)
    const img = container.querySelector('img')
    expect(img).toHaveAttribute('src', 'https://x.test/a.png')
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('alt', '')
  })

  it('shows the initial when there is no image', () => {
    const { container } = render(<ProductThumb name="laptop" />)
    expect(container.querySelector('img')).toBeNull()
    expect(container).toHaveTextContent('L')
  })

  it('falls back to the initial when the image fails to load', () => {
    const { container } = render(<ProductThumb name="Laptop" imageUrl="https://x.test/broken.png" />)
    fireEvent.error(container.querySelector('img')!)
    expect(container.querySelector('img')).toBeNull()
    expect(container).toHaveTextContent('L')
  })
})
