import { describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { CallId } from '@deepseek-ai/dsh-llm'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import { apply, Config, inject, name } from '../src/index.ts'

const testSignal = new AbortController().signal

async function setup(config?: unknown) {
  const ctx = new Context()
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolRuntime)
  await ctx.plugin({ name, inject, Config, apply }, config)
  return ctx
}

describe('dsh-plugin-hello', () => {
  it('registers the hello tool', async () => {
    const ctx = await setup()
    expect(ctx.tools.schemas().map(schema => schema.name)).toContain('hello')
  })

  it('greets by name with the default greeting', async () => {
    const ctx = await setup()
    const result = await ctx.tools.execute({
      signal: testSignal,
      callId: CallId('c1'),
      name: 'hello',
      arguments: { name: 'Ada' },
    })
    expect(result).toEqual({
      content: [{ type: 'text', text: 'Hello, Ada!' }],
      isError: false,
      value: 'Hello, Ada!',
    })
  })

  it('uses a configured greeting', async () => {
    const ctx = await setup({ greeting: 'Howdy' })
    const result = await ctx.tools.execute({
      signal: testSignal,
      callId: CallId('c2'),
      name: 'hello',
      arguments: { name: 'Grace' },
    })
    expect(result.value).toBe('Howdy, Grace!')
  })
})
