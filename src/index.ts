/**
 * A minimal DeepSeek Harness community plugin: registers a `hello` tool that
 * greets a caller by name. Serves as the smallest runnable example of a
 * `dsh-plugin` bundle.
 *
 * @module dsh-plugin-hello
 */

import type { Context } from '@deepseek-ai/cordis'
import { defineTool } from '@deepseek-ai/dsh-tools'
import z from '@deepseek-ai/schemastery'

/** Cordis plugin name used by loader diagnostics. */
export const name = 'hello-plugin'

/** The tool registry the plugin registers into. */
export const inject = ['tools']

/** Plugin configuration. Invalid values fail plugin load. */
export interface Config {
  /** Greeting prefix prepended to the caller's name. */
  greeting: string
}

/** Schemastery schema validating {@link Config}; `greeting` defaults to `Hello`. */
export const Config: z<Config> = z.object({
  greeting: z.string().default('Hello'),
})

/**
 * Register the `hello` tool for the lifetime of `ctx`.
 * @param ctx - plugin context; the registration is disposed with the plugin.
 * @param config - validated greeting configuration.
 */
export function apply(ctx: Context, config: Config): void {
  const greeting = config.greeting
  ctx.tools.register(defineTool({
    name: 'hello',
    description: 'Greet someone by name.',
    parameters: {
      name: { type: 'string', required: true, description: 'The name to greet' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args) {
      return `${greeting}, ${args.name}!`
    },
  }))
}
