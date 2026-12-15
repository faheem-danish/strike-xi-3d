"use client";

import { Component, createRef, type ReactNode } from "react";

export default class SceneBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  private container = createRef<HTMLDivElement>();

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidMount() {
    this.container.current?.addEventListener("webglcontextlost", this.onContextLost, true);
  }

  componentWillUnmount() {
    this.container.current?.removeEventListener("webglcontextlost", this.onContextLost, true);
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  private onContextLost = () => {
    this.props.onFailure();
  };

  render() {
    return this.state.failed ? null : (
      <div ref={this.container} className="h-full w-full">
        {this.props.children}
      </div>
    );
  }
}
