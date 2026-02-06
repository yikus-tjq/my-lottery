export interface IPersonConfig {
  id: number
  uuid: string
  name: string
  avatar: string
  prizeList: IPrizeConfig[]
}

export interface IPrizeConfig {
  name: string
  probability: number
  stock: number
  avatar: string
}
