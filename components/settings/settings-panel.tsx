"use client"

import { useEffect, useState } from "react"
import type { TreeRenderData } from "@/lib/life-tree/render"
import type { UserProfile } from "@/lib/life-tree/types"

type ProfileInput = {
  name: string
  birthday: string
  origin: string
  career: string
}

export function SettingsPanel({
  user,
  renderData,
  busy,
  onSaveProfile,
  onSaveTreeName,
}: {
  user: UserProfile | null
  renderData: TreeRenderData | null
  busy: boolean
  onSaveProfile: (input: ProfileInput) => Promise<void>
  onSaveTreeName: (treeName: string) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [treeName, setTreeName] = useState(renderData?.tree.name ?? "")
  const [profile, setProfile] = useState<ProfileInput>({ name: "", birthday: "", origin: "", career: "" })

  useEffect(() => {
    setTreeName(renderData?.tree.name ?? "")
  }, [renderData?.tree.name])

  useEffect(() => {
    if (!user) return
    setProfile({ name: user.name, birthday: user.birthday, origin: user.origin, career: user.career })
  }, [user])

  function updateProfile(key: keyof ProfileInput, value: string) {
    setProfile((current) => ({ ...current, [key]: value }))
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>设置</h2>
        <button className="text-button" type="button" onClick={() => setOpen((value) => !value)}>{open ? "收起" : "编辑"}</button>
      </div>
      {!open ? <p className="settings-hint">树名和主人信息可以随时调整。</p> : (
        <div className="settings-form">
          <label className="field-row">
            <span>树名</span>
            <input value={treeName} onChange={(event) => setTreeName(event.target.value)} />
          </label>
          <button className="secondary-button" disabled={busy || !treeName} type="button" onClick={() => onSaveTreeName(treeName)}>保存树名</button>

          <label className="field-row">
            <span>姓名</span>
            <input value={profile.name} onChange={(event) => updateProfile("name", event.target.value)} />
          </label>
          <label className="field-row">
            <span>生日</span>
            <input type="date" value={profile.birthday} onChange={(event) => updateProfile("birthday", event.target.value)} />
          </label>
          <label className="field-row">
            <span>家乡</span>
            <input value={profile.origin} onChange={(event) => updateProfile("origin", event.target.value)} />
          </label>
          <label className="field-row">
            <span>职业</span>
            <input value={profile.career} onChange={(event) => updateProfile("career", event.target.value)} />
          </label>
          <button className="secondary-button" disabled={busy || !profile.name || !profile.birthday || !profile.origin || !profile.career} type="button" onClick={() => onSaveProfile(profile)}>保存主人信息</button>
        </div>
      )}
      <div className="data-export">
        <div>
          <b>数据备份</b>
          <p>下载包含成长、事件、目标和日志的 JSON 文件。</p>
        </div>
        <a className="export-link" href="/api/v1/export" download>下载备份</a>
      </div>
    </section>
  )
}
