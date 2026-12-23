"use client"

import React from "react"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Reveal } from "@/components/story/reveal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { Texture } from "@/components/story/textures"
import { Code2, BrainCircuit, Cpu, Check, Loader2 } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowSlide, DrawnCheck, FormError } from "@/components/story/micro"

/**
 * Where applications go:
 * 1. Always emailed to careers@intivindia.in via FormSubmit (same as Contact / Partner).
 * 2. Optionally appended to a Google Sheet when NEXT_PUBLIC_CAREERS_SHEET_URL is set
 *    at build time (see docs/careers-google-sheet.md).
 */
const FORMSUBMIT_URL = "https://formsubmit.co/ajax/careers@intivindia.in"
const SHEET_URL = process.env.NEXT_PUBLIC_CAREERS_SHEET_URL

const roles = [
  {
    id: "developer",
    icon: Code2,
    title: "Software Developer",
    description: "Build the web platforms, dashboards and backends that put our hardware and AI in people's hands.",
    skills: ["React / Next.js", "Node.js or Python", "REST & databases", "Cloud deployment"],
  },
  {
    id: "ai-engineer",
    icon: BrainCircuit,
    title: "AI Engineer",
    description: "Train, tune and ship models: from vision on drones to LLM-powered tools for our partners.",
    skills: ["Python & PyTorch", "Computer vision / LLMs", "Data pipelines", "Edge inference"],
  },
  {
    id: "embedded-engineer",
    icon: Cpu,
    title: "Embedded Electronics Engineer",
    description: "Design the boards and firmware inside our drones, robots and IoT systems.",
    skills: ["C / C++ firmware", "STM32 / ESP32", "PCB design", "Sensors & protocols"],
  },
]

const perks = ["Real products, not slideware", "Hardware + software under one roof", "Response within 7 days"]

const selectClass =
  "h-12 w-full cursor-pointer rounded-xl border border-input bg-white px-4 text-base text-ink outline-none transition-[box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"

export default function CareersPage() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const form = e.currentTarget
    const formData = new FormData(form)
    const roleTitle = roles.find((r) => r.id === formData.get("role"))?.title ?? String(formData.get("role") ?? "")
    formData.set("_subject", `New Job Application: ${roleTitle} - IntivIndia`)
    formData.set("roleTitle", roleTitle)

    // Copy for the Google Sheet (without FormSubmit's config fields).
    const sheetData = new URLSearchParams()
    formData.forEach((value, key) => {
      if (!key.startsWith("_") && typeof value === "string") sheetData.append(key, value)
    })
    sheetData.append("submittedAt", new Date().toISOString())

    try {
      const [emailResult, sheetResult] = await Promise.allSettled([
        fetch(FORMSUBMIT_URL, { method: "POST", headers: { Accept: "application/json" }, body: formData }),
        SHEET_URL
          ? fetch(SHEET_URL, { method: "POST", mode: "no-cors", body: sheetData })
          : Promise.reject(new Error("no sheet configured")),
      ])

      // FormSubmit replies HTTP 200 even on failure, so check its JSON "success" flag too.
      let emailOk = false
      if (emailResult.status === "fulfilled" && emailResult.value.ok) {
        const data = await emailResult.value.json().catch(() => null)
        emailOk = data?.success === true || data?.success === "true"
      }
      const sheetOk = sheetResult.status === "fulfilled"

      if (emailOk || sheetOk) {
        setIsSubmitted(true)
        form.reset()
      } else {
        setError("Something went wrong. Please try again or email your resume to us directly.")
      }
    } catch {
      setError("Something went wrong. Please try again or email your resume to us directly.")
    } finally {
      setIsLoading(false)
    }
  }

  const chooseRole = (id: string) => {
    setSelectedRole(id)
    document.getElementById("apply-form")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <>
      <Navbar />
      <main id="main" className="relative isolate pt-16 md:pt-[72px]">
        <Texture variant="sunrise" className="h-[90vh]" />
        {/* Opening */}
        <section className="pb-16 pt-16 md:pb-20 md:pt-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <Reveal>
              <h1 className="max-w-4xl text-[clamp(2.4rem,10vw,3rem)] font-semibold leading-[1.04] tracking-tight text-ink md:text-7xl">
                Build what India <span className="text-saffron">ships next.</span>
              </h1>
              <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-ink-soft md:text-xl">
                We are a small team of engineers turning ideas into working products across software, AI and
                hardware. If you like seeing your work leave the lab, we would like to meet you.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Open roles */}
        <section className="relative isolate overflow-hidden border-t border-border bg-mist/60 py-16 md:py-24">
          <Texture variant="contours" />
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <Reveal>
              <h2 className="text-3xl font-semibold tracking-tight text-ink md:text-5xl">Open roles</h2>
            </Reveal>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {roles.map((role, i) => {
                const selected = selectedRole === role.id
                return (
                  <Reveal key={role.id} delay={i * 0.06}>
                    <button
                      type="button"
                      onClick={() => chooseRole(role.id)}
                      aria-pressed={selected}
                      className={cn(
                        "group flex h-full w-full flex-col rounded-[20px] border p-6 text-left md:p-7 transition-[border-color,box-shadow,transform] duration-300 active:scale-[0.99]",
                        selected
                          ? "border-ink bg-white shadow-[0_24px_60px_-36px_rgba(11,38,64,0.45)]"
                          : "border-ink/[0.06] bg-white hover:-translate-y-0.5 hover:border-ink/25"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <role.icon className="size-7 text-ink" strokeWidth={1.5} aria-hidden />
                        <span
                          className={cn(
                            "flex size-6 items-center justify-center rounded-full border transition-[background-color,border-color,transform] duration-300 group-hover:scale-110",
                            selected ? "border-saffron bg-saffron text-white" : "border-border"
                          )}
                          aria-hidden
                        >
                          <AnimatePresence>
                            {selected && (
                              <motion.span
                                initial={{ scale: 0, rotate: -45 }}
                                animate={{ scale: 1, rotate: 0 }}
                                exit={{ scale: 0 }}
                                transition={{ type: "spring", stiffness: 520, damping: 26 }}
                                className="flex"
                              >
                                <Check className="size-3.5" strokeWidth={2.5} />
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </span>
                      </div>
                      <h3 className="mt-8 text-xl font-semibold tracking-tight text-ink">{role.title}</h3>
                      <p className="mt-2 leading-relaxed text-ink-soft">{role.description}</p>
                      <ul className="mt-6 space-y-2 border-t border-border pt-5">
                        {role.skills.map((skill) => (
                          <li key={skill} className="text-sm text-muted-foreground">
                            {skill}
                          </li>
                        ))}
                      </ul>
                      <span className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-medium text-ink">
                        Apply for this role
                        <ArrowSlide />
                      </span>
                    </button>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>

        {/* Application Form */}
        <section id="apply-form" className="scroll-mt-24 py-16 md:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-4">
              <h2 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">Apply now.</h2>
              <p className="mt-4 max-w-[40ch] leading-relaxed text-ink-soft">
                A few basics are all we need. Freshers and experienced engineers are both welcome.
              </p>
              <ul className="mt-8 space-y-3 text-ink">
                {perks.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <Check className="size-4 text-india-green" strokeWidth={2.25} aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
              <div className="rounded-[20px] border border-border bg-white p-6 shadow-[0_24px_60px_-36px_rgba(11,38,64,0.35)] md:p-10">
                {isSubmitted ? (
                  <div role="status" className="flex flex-col items-start py-10">
                    <DrawnCheck />
                    <h3 className="mt-6 text-3xl font-semibold tracking-tight text-ink">Application received.</h3>
                    <p className="mt-3 max-w-md leading-relaxed text-ink-soft">
                      Thank you for applying to Intiv India. Our team will review your profile and get back to you
                      within 7 days.
                    </p>
                    <Button
                      className="mt-8 border-ink/15 bg-white text-ink hover:bg-mist hover:text-ink"
                      variant="outline"
                      onClick={() => {
                        setIsSubmitted(false)
                        setSelectedRole(null)
                      }}
                    >
                      Submit another application
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* FormSubmit config fields */}
                    <input type="hidden" name="_template" value="table" />
                    <input type="hidden" name="_captcha" value="false" />
                    {/* Honeypot field — bots tend to fill this in, humans never see it */}
                    <input type="text" name="_honey" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />

                    <div className="group/field space-y-2">
                      <Label htmlFor="role" className="text-ink transition-colors group-focus-within/field:text-saffron-ink">Role</Label>
                      <select
                        id="role"
                        name="role"
                        value={selectedRole || ""}
                        onChange={(e) => setSelectedRole(e.target.value || null)}
                        className={selectClass}
                        required
                      >
                        <option value="">Select a role</option>
                        {roles.map((role) => (
                          <option key={role.id} value={role.id}>{role.title}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="group/field space-y-2">
                        <Label htmlFor="name" className="text-ink transition-colors group-focus-within/field:text-saffron-ink">Full name</Label>
                        <Input id="name" name="name" placeholder="Aarav Mehta" autoComplete="name" required />
                      </div>
                      <div className="group/field space-y-2">
                        <Label htmlFor="email" className="text-ink transition-colors group-focus-within/field:text-saffron-ink">Email</Label>
                        <Input id="email" name="email" type="email" placeholder="aarav@gmail.com" autoComplete="email" spellCheck={false} required />
                      </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="group/field space-y-2">
                        <Label htmlFor="phone" className="text-ink transition-colors group-focus-within/field:text-saffron-ink">Mobile number</Label>
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          placeholder="+91 98765 43210"
                          autoComplete="tel"
                          pattern="[+]?[0-9 \-]{10,16}"
                          title="Enter a valid mobile number, e.g. +91 98765 43210"
                          required
                        />
                      </div>
                      <div className="group/field space-y-2">
                        <Label htmlFor="city" className="text-ink transition-colors group-focus-within/field:text-saffron-ink">Current city</Label>
                        <Input id="city" name="city" placeholder="Ahmedabad" autoComplete="address-level2" required />
                      </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="group/field space-y-2">
                        <Label htmlFor="experience" className="text-ink transition-colors group-focus-within/field:text-saffron-ink">Experience</Label>
                        <select id="experience" name="experience" className={selectClass} required>
                          <option value="">Select experience</option>
                          <option value="Fresher / Intern">Fresher / Intern</option>
                          <option value="0-1 years">0–1 years</option>
                          <option value="1-3 years">1–3 years</option>
                          <option value="3-5 years">3–5 years</option>
                          <option value="5+ years">5+ years</option>
                        </select>
                      </div>
                      <div className="group/field space-y-2">
                        <Label htmlFor="education" className="text-ink transition-colors group-focus-within/field:text-saffron-ink">Highest qualification</Label>
                        <Input id="education" name="education" placeholder="e.g. B.Tech ECE, 2025" required />
                      </div>
                    </div>

                    <div className="group/field space-y-2">
                      <Label htmlFor="resume" className="text-ink transition-colors group-focus-within/field:text-saffron-ink">Resume link</Label>
                      <Input
                        id="resume"
                        name="resume"
                        type="url"
                        placeholder="Google Drive / Dropbox link (set to 'anyone with the link')"
                        spellCheck={false}
                        required
                      />
                    </div>

                    <div className="group/field space-y-2">
                      <Label htmlFor="portfolio" className="text-ink transition-colors group-focus-within/field:text-saffron-ink">LinkedIn, GitHub or portfolio</Label>
                      <Input id="portfolio" name="portfolio" type="url" placeholder="Optional" spellCheck={false} />
                    </div>

                    <div className="group/field space-y-2">
                      <Label htmlFor="about" className="text-ink transition-colors group-focus-within/field:text-saffron-ink">Why Intiv?</Label>
                      <Textarea
                        id="about"
                        name="about"
                        placeholder="Tell us briefly about a project you are proud of and why this role interests you…"
                        className="min-h-[120px] resize-none"
                      />
                    </div>

                    <FormError message={error} />

                    <Button
                      type="submit"
                      size="lg"
                      className="group w-full bg-ink text-white hover:bg-ink/90"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="animate-spin" aria-hidden />
                          Submitting…
                        </>
                      ) : (
                        <>
                          Submit application
                          <ArrowSlide />
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
