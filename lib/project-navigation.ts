function travel(sectionHeight: number, viewportHeight: number) {
    return Math.max(0, sectionHeight - viewportHeight)
}

export function projectAtScroll(scroll: number, sectionHeight: number, viewportHeight: number, count: number) {
    const distance = travel(sectionHeight, viewportHeight)
    if (count <= 1 || distance === 0) return 0
    const progress = Math.min(1, Math.max(0, scroll / distance))
    return Math.round(progress * (count - 1))
}

export function scrollForProject(index: number, sectionHeight: number, viewportHeight: number, count: number) {
    if (count <= 1) return 0
    const progress = Math.min(count - 1, Math.max(0, index)) / (count - 1)
    return progress * travel(sectionHeight, viewportHeight)
}

export function shouldWarmProjectImage(index: number, active: number, approached: boolean) {
    return approached && Math.abs(index - active) <= 1
}
