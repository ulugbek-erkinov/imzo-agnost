import {
  type EimzoReply,
  ImzoError,
  type MethodArgs,
  type MethodName,
  type MethodReply,
  type PluginName,
} from '@imzokit/protocol';
import type { SendOptions, Transport } from '@imzokit/transport';

/** Typed plugin calls. The only place that turns `success: false` into an error. */
export class Caller {
  constructor(
    readonly transport: Transport,
    /** `plugin.method` pairs this E-IMZO offers. Empty means "unknown": every call is attempted. */
    readonly methods: ReadonlySet<string>,
  ) {}

  /** True if this E-IMZO offers the plugin (or one of its methods). */
  has(plugin: string, method?: string): boolean {
    if (this.methods.size === 0) return true;
    if (method !== undefined) return this.methods.has(`${plugin}.${method}`);
    for (const m of this.methods) if (m.startsWith(`${plugin}.`)) return true;
    return false;
  }

  /** Call a method documented in the generated manifest, with typed arguments and reply. */
  call<P extends PluginName, M extends MethodName<P>>(
    plugin: P,
    method: M,
    args: MethodArgs<P, M>,
    options?: SendOptions,
  ): Promise<MethodReply<P, M>> {
    return this.callAny(plugin, method, args, options) as Promise<MethodReply<P, M>>;
  }

  /** Call any plugin method, including ones this SDK version has no types for (older editions). */
  async callAny(
    plugin: string,
    method: string,
    args: readonly unknown[] = [],
    options?: SendOptions,
  ): Promise<EimzoReply> {
    if (!this.has(plugin, method)) {
      throw new ImzoError('PLUGIN_UNAVAILABLE', `This E-IMZO does not offer ${plugin}.${method}`);
    }
    const frame =
      args.length > 0 ? { plugin, name: method, arguments: args } : { plugin, name: method };
    const reply = await this.transport.send(frame, options);
    if (reply.success !== true) {
      throw new ImzoError('EIMZO_FAILED', `${plugin}.${method}: ${reply.reason ?? 'failed'}`, {
        reason: reply.reason ?? '',
      });
    }
    return reply;
  }
}
