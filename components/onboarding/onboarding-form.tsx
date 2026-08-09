"use client"

import { useState } from "react"

type ProfileInput = {
  name: string
  birthday: string
  origin: string
  career: string
}

export function OnboardingForm({
  mode,
  busy,
  onCreateProfile,
  onInitTree,
}: {
  mode: "profile" | "tree"
  busy: boolean
  onCreateProfile: (input: ProfileInput) => Promise<void>
  onInitTree: () => Promise<void>
}) {
  const [profile, setProfile] = useState<ProfileInput>({
    name: "",
    birthday: "1994-03-12",
    origin: "",
    career: "",
  })

  function update(key: keyof ProfileInput, value: string) {
    setProfile((current) => ({ ...current, [key]: value }))
  }

  if (mode === "tree") {
    return (
      <main className="onboarding-shell">
        <section className="onboarding-panel">
          <h1>生成你的生命树</h1>
          <p>资料已经绑定完成，现在可以根据生日、家乡、职业和星座生成第一棵主树。</p>
          <button className="primary-button" disabled={busy} type="button" onClick={onInitTree}>
            {busy ? "正在生成" : "生成生命树"}
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="onboarding-shell">
      <section className="onboarding-panel">
        <h1>绑定你的生命信息</h1>
        <p>这些信息会成为生命树的 DNA：树种、环境、颜色和初始特质会从这里生成。</p>

        <label className="field-row">
          <span>姓名</span>
          <input value={profile.name} onChange={(event) => update("name", event.target.value)} placeholder="你的名字" />
        </label>
        <label className="field-row">
          <span>生日</span>
          <input type="date" value={profile.birthday} onChange={(event) => update("birthday", event.target.value)} />
        </label>
        <label className="field-row">
          <span>家乡</span>
          <input value={profile.origin} onChange={(event) => update("origin", event.target.value)} placeholder="例如：四川" />
        </label>
        <label className="field-row">
          <span>职业</span>
          <input value={profile.career} onChange={(event) => update("career", event.target.value)} placeholder="例如：程序员" />
        </label>

        <button className="primary-button" disabled={busy || !profile.name || !profile.origin || !profile.career} type="button" onClick={() => onCreateProfile(profile)}>
          {busy ? "正在绑定" : "绑定并继续"}
        </button>
      </section>
    </main>
  )
}
