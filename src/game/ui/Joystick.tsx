import { useRef, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { Move } from "lucide-react";
import type { Input } from "../sim/adventure";
import { joystickVector } from "../sim/realms";
export function Joystick({ input }: { input: RefObject<Input> }) {
  const knob = useRef<HTMLSpanElement>(null), pointer = useRef<number | null>(null);
  const move = (e: React.PointerEvent<HTMLButtonElement>) => { if (pointer.current !== e.pointerId) return; const b = e.currentTarget.getBoundingClientRect(); const v = joystickVector(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2, 44); input.current.forward = v.forward; input.current.right = v.right; if (knob.current) knob.current.style.transform = `translate(${v.right * 36}px, ${-v.forward * 36}px)`; };
  const reset = () => { pointer.current = null; input.current.forward = 0; input.current.right = 0; if (knob.current) knob.current.style.transform = "translate(0,0)"; };
  return <Button variant="outline" className="realm-joystick" aria-label="Joystick gerakan" onPointerDown={e => { if (pointer.current !== null) return; pointer.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={move} onPointerUp={reset} onPointerCancel={reset} onLostPointerCapture={reset}><span ref={knob} className="realm-stick"><Move /></span></Button>;
}