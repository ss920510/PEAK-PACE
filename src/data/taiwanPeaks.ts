import type { PeakInfo } from '../types/models';

export type BaiyueRegion =
  | '玉山群峰'
  | '雪山群峰'
  | '大小霸與武陵四秀'
  | '南湖與北二段'
  | '合歡與奇萊群峰'
  | '能高安東軍與干卓萬'
  | '南三段與郡大西巒'
  | '馬博橫斷與南二段'
  | '南橫與北大武';

export const BAIYUE_REGIONS: BaiyueRegion[] = [
  '玉山群峰',
  '雪山群峰',
  '大小霸與武陵四秀',
  '南湖與北二段',
  '合歡與奇萊群峰',
  '能高安東軍與干卓萬',
  '南三段與郡大西巒',
  '馬博橫斷與南二段',
  '南橫與北大武',
];

export interface TaiwanPeakEntry {
  id: string;
  number: number;
  group: 'baiyue' | 'xiaobaiyue';
  name: string;
  county: string;
  elevation: number;
  region?: BaiyueRegion;
}

/**
 * 台灣百岳完整清單（100 座，依海拔由高至低編號 001～100）
 */
export const TAIWAN_BAIYUE: TaiwanPeakEntry[] = [
  { id: 'by-001', number: 1, group: 'baiyue', name: '玉山', county: '南投縣、嘉義縣、高雄市', elevation: 3952 },
  { id: 'by-002', number: 2, group: 'baiyue', name: '雪山', county: '苗栗縣、臺中市', elevation: 3886 },
  { id: 'by-003', number: 3, group: 'baiyue', name: '玉山東峰', county: '南投縣、高雄市', elevation: 3869 },
  { id: 'by-004', number: 4, group: 'baiyue', name: '玉山北峰', county: '南投縣', elevation: 3858 },
  { id: 'by-005', number: 5, group: 'baiyue', name: '玉山南峰', county: '高雄市', elevation: 3844 },
  { id: 'by-006', number: 6, group: 'baiyue', name: '秀姑巒山', county: '南投縣、花蓮縣', elevation: 3825 },
  { id: 'by-007', number: 7, group: 'baiyue', name: '馬博拉斯山', county: '南投縣、花蓮縣', elevation: 3785 },
  { id: 'by-008', number: 8, group: 'baiyue', name: '南湖大山', county: '臺中市、花蓮縣', elevation: 3742 },
  { id: 'by-009', number: 9, group: 'baiyue', name: '東小南山', county: '高雄市', elevation: 3711 },
  { id: 'by-010', number: 10, group: 'baiyue', name: '中央尖山', county: '臺中市、花蓮縣', elevation: 3705 },
  { id: 'by-011', number: 11, group: 'baiyue', name: '雪山北峰', county: '苗栗縣、臺中市', elevation: 3703 },
  { id: 'by-012', number: 12, group: 'baiyue', name: '關山', county: '高雄市、臺東縣', elevation: 3668 },
  { id: 'by-013', number: 13, group: 'baiyue', name: '大水窟山', county: '南投縣、花蓮縣', elevation: 3642 },
  { id: 'by-014', number: 14, group: 'baiyue', name: '南湖大山東峰', county: '臺中市、花蓮縣、宜蘭縣', elevation: 3632 },
  { id: 'by-015', number: 15, group: 'baiyue', name: '東郡大山', county: '南投縣', elevation: 3619 },
  { id: 'by-016', number: 16, group: 'baiyue', name: '奇萊北峰', county: '花蓮縣', elevation: 3607 },
  { id: 'by-017', number: 17, group: 'baiyue', name: '向陽山', county: '高雄市、臺東縣', elevation: 3603 },
  { id: 'by-018', number: 18, group: 'baiyue', name: '大劍山', county: '臺中市', elevation: 3594 },
  { id: 'by-019', number: 19, group: 'baiyue', name: '雲峰', county: '高雄市', elevation: 3564 },
  { id: 'by-020', number: 20, group: 'baiyue', name: '奇萊主山', county: '南投縣、花蓮縣', elevation: 3560 },
  { id: 'by-021', number: 21, group: 'baiyue', name: '馬利加南山', county: '南投縣、花蓮縣', elevation: 3546 },
  { id: 'by-022', number: 22, group: 'baiyue', name: '南湖北山', county: '臺中市、宜蘭縣', elevation: 3536 },
  { id: 'by-023', number: 23, group: 'baiyue', name: '大雪山', county: '苗栗縣、臺中市', elevation: 3530 },
  { id: 'by-024', number: 24, group: 'baiyue', name: '品田山', county: '新竹縣、臺中市', elevation: 3524 },
  { id: 'by-025', number: 25, group: 'baiyue', name: '玉山西峰', county: '南投縣、嘉義縣', elevation: 3518 },
  { id: 'by-026', number: 26, group: 'baiyue', name: '頭鷹山', county: '苗栗縣、臺中市', elevation: 3510 },
  { id: 'by-027', number: 27, group: 'baiyue', name: '三叉山', county: '高雄市、花蓮縣、臺東縣', elevation: 3496 },
  { id: 'by-028', number: 28, group: 'baiyue', name: '大霸尖山', county: '新竹縣、苗栗縣', elevation: 3492 },
  { id: 'by-029', number: 29, group: 'baiyue', name: '南湖大山南峰', county: '臺中市、花蓮縣', elevation: 3475 },
  { id: 'by-030', number: 30, group: 'baiyue', name: '東巒大山', county: '南投縣', elevation: 3468 },
  { id: 'by-031', number: 31, group: 'baiyue', name: '無明山', county: '臺中市、花蓮縣', elevation: 3451 },
  { id: 'by-032', number: 32, group: 'baiyue', name: '巴巴山', county: '臺中市、花蓮縣', elevation: 3449 },
  { id: 'by-033', number: 33, group: 'baiyue', name: '馬西山', county: '花蓮縣', elevation: 3443 },
  { id: 'by-034', number: 34, group: 'baiyue', name: '北合歡山', county: '南投縣、花蓮縣', elevation: 3422 },
  { id: 'by-035', number: 35, group: 'baiyue', name: '合歡山東峰', county: '南投縣、花蓮縣', elevation: 3421 },
  { id: 'by-036', number: 36, group: 'baiyue', name: '小霸尖山', county: '苗栗縣', elevation: 3418 },
  { id: 'by-037', number: 37, group: 'baiyue', name: '合歡山主峰', county: '南投縣', elevation: 3417 },
  { id: 'by-038', number: 38, group: 'baiyue', name: '南玉山', county: '高雄市', elevation: 3383 },
  { id: 'by-039', number: 39, group: 'baiyue', name: '畢祿山', county: '南投縣、花蓮縣', elevation: 3371 },
  { id: 'by-040', number: 40, group: 'baiyue', name: '卓社大山', county: '南投縣', elevation: 3369 },
  { id: 'by-041', number: 41, group: 'baiyue', name: '奇萊南峰', county: '南投縣', elevation: 3358 },
  { id: 'by-042', number: 42, group: 'baiyue', name: '南雙頭山', county: '高雄市、花蓮縣', elevation: 3356 },
  { id: 'by-043', number: 43, group: 'baiyue', name: '能高山南峰', county: '南投縣、花蓮縣', elevation: 3349 },
  { id: 'by-044', number: 44, group: 'baiyue', name: '志佳陽大山', county: '臺中市', elevation: 3345 },
  { id: 'by-045', number: 45, group: 'baiyue', name: '白姑大山', county: '南投縣、臺中市', elevation: 3341 },
  { id: 'by-046', number: 46, group: 'baiyue', name: '八通關山', county: '南投縣', elevation: 3335 },
  { id: 'by-047', number: 47, group: 'baiyue', name: '新康山', county: '花蓮縣', elevation: 3331 },
  { id: 'by-048', number: 48, group: 'baiyue', name: '丹大山', county: '南投縣、花蓮縣', elevation: 3325 },
  { id: 'by-049', number: 49, group: 'baiyue', name: '桃山', county: '新竹縣、臺中市', elevation: 3325 },
  { id: 'by-050', number: 50, group: 'baiyue', name: '佳陽山', county: '臺中市', elevation: 3314 },
  { id: 'by-051', number: 51, group: 'baiyue', name: '火石山', county: '苗栗縣、臺中市', elevation: 3310 },
  { id: 'by-052', number: 52, group: 'baiyue', name: '池有山', county: '新竹縣、臺中市', elevation: 3303 },
  { id: 'by-053', number: 53, group: 'baiyue', name: '伊澤山', county: '新竹縣、苗栗縣', elevation: 3297 },
  { id: 'by-054', number: 54, group: 'baiyue', name: '卑南主山', county: '高雄市、臺東縣', elevation: 3295 },
  { id: 'by-055', number: 55, group: 'baiyue', name: '干卓萬山', county: '南投縣', elevation: 3284 },
  { id: 'by-056', number: 56, group: 'baiyue', name: '太魯閣大山', county: '花蓮縣', elevation: 3283 },
  { id: 'by-057', number: 57, group: 'baiyue', name: '轆轆山', county: '高雄市', elevation: 3279 },
  { id: 'by-058', number: 58, group: 'baiyue', name: '喀西帕南山', county: '花蓮縣', elevation: 3276 },
  { id: 'by-059', number: 59, group: 'baiyue', name: '內嶺爾山', county: '花蓮縣', elevation: 3275 },
  { id: 'by-060', number: 60, group: 'baiyue', name: '鈴鳴山', county: '臺中市、花蓮縣', elevation: 3272 },
  { id: 'by-061', number: 61, group: 'baiyue', name: '郡大山', county: '南投縣', elevation: 3265 },
  { id: 'by-062', number: 62, group: 'baiyue', name: '能高山', county: '南投縣、花蓮縣', elevation: 3262 },
  { id: 'by-063', number: 63, group: 'baiyue', name: '萬東山西峰（火山）', county: '南投縣', elevation: 3258 },
  { id: 'by-064', number: 64, group: 'baiyue', name: '劍山（小劍山）', county: '臺中市', elevation: 3253 },
  { id: 'by-065', number: 65, group: 'baiyue', name: '屏風山', county: '花蓮縣', elevation: 3250 },
  { id: 'by-066', number: 66, group: 'baiyue', name: '小關山', county: '高雄市、臺東縣', elevation: 3249 },
  { id: 'by-067', number: 67, group: 'baiyue', name: '義西請馬至山', county: '南投縣、花蓮縣', elevation: 3245 },
  { id: 'by-068', number: 68, group: 'baiyue', name: '牧山', county: '南投縣', elevation: 3241 },
  { id: 'by-069', number: 69, group: 'baiyue', name: '玉山前峰', county: '南投縣、嘉義縣', elevation: 3239 },
  { id: 'by-070', number: 70, group: 'baiyue', name: '石門山', county: '南投縣、花蓮縣', elevation: 3237 },
  { id: 'by-071', number: 71, group: 'baiyue', name: '無雙山', county: '南投縣', elevation: 3231 },
  { id: 'by-072', number: 72, group: 'baiyue', name: '塔關山', county: '高雄市、臺東縣', elevation: 3222 },
  { id: 'by-073', number: 73, group: 'baiyue', name: '馬比杉山', county: '宜蘭縣、花蓮縣', elevation: 3211 },
  { id: 'by-074', number: 74, group: 'baiyue', name: '達芬尖山', county: '南投縣、高雄市、花蓮縣', elevation: 3208 },
  { id: 'by-075', number: 75, group: 'baiyue', name: '雪山東峰', county: '臺中市', elevation: 3201 },
  { id: 'by-076', number: 76, group: 'baiyue', name: '南華山（能高北峰）', county: '南投縣、花蓮縣', elevation: 3184 },
  { id: 'by-077', number: 77, group: 'baiyue', name: '關山嶺山', county: '高雄市、臺東縣', elevation: 3176 },
  { id: 'by-078', number: 78, group: 'baiyue', name: '海諾南山', county: '高雄市、臺東縣', elevation: 3175 },
  { id: 'by-079', number: 79, group: 'baiyue', name: '中雪山', county: '苗栗縣', elevation: 3173 },
  { id: 'by-080', number: 80, group: 'baiyue', name: '閂山', county: '臺中市', elevation: 3168 },
  { id: 'by-081', number: 81, group: 'baiyue', name: '甘薯峰', county: '臺中市、花蓮縣', elevation: 3158 },
  { id: 'by-082', number: 82, group: 'baiyue', name: '西合歡山', county: '南投縣', elevation: 3145 },
  { id: 'by-083', number: 83, group: 'baiyue', name: '審馬陣山', county: '臺中市、宜蘭縣', elevation: 3141 },
  { id: 'by-084', number: 84, group: 'baiyue', name: '喀拉業山', county: '新竹縣、宜蘭縣', elevation: 3133 },
  { id: 'by-085', number: 85, group: 'baiyue', name: '庫哈諾辛山', county: '高雄市', elevation: 3115 },
  { id: 'by-086', number: 86, group: 'baiyue', name: '加利山', county: '苗栗縣', elevation: 3112 },
  { id: 'by-087', number: 87, group: 'baiyue', name: '白石山', county: '南投縣、花蓮縣', elevation: 3110 },
  { id: 'by-088', number: 88, group: 'baiyue', name: '磐石山', county: '花蓮縣', elevation: 3106 },
  { id: 'by-089', number: 89, group: 'baiyue', name: '帕托魯山', county: '花蓮縣', elevation: 3101 },
  { id: 'by-090', number: 90, group: 'baiyue', name: '北大武山', county: '屏東縣、臺東縣', elevation: 3092 },
  { id: 'by-091', number: 91, group: 'baiyue', name: '西巒大山', county: '南投縣', elevation: 3081 },
  { id: 'by-092', number: 92, group: 'baiyue', name: '塔芬山', county: '高雄市、花蓮縣', elevation: 3070 },
  { id: 'by-093', number: 93, group: 'baiyue', name: '立霧主山', county: '花蓮縣', elevation: 3070 },
  { id: 'by-094', number: 94, group: 'baiyue', name: '安東軍山', county: '南投縣、花蓮縣', elevation: 3068 },
  { id: 'by-095', number: 95, group: 'baiyue', name: '光頭山', county: '南投縣、花蓮縣', elevation: 3060 },
  { id: 'by-096', number: 96, group: 'baiyue', name: '羊頭山', county: '花蓮縣', elevation: 3035 },
  { id: 'by-097', number: 97, group: 'baiyue', name: '布拉克桑山', county: '花蓮縣、臺東縣', elevation: 3026 },
  { id: 'by-098', number: 98, group: 'baiyue', name: '駒盆山', county: '南投縣', elevation: 3022 },
  { id: 'by-099', number: 99, group: 'baiyue', name: '六順山', county: '南投縣、花蓮縣', elevation: 2999 },
  { id: 'by-100', number: 100, group: 'baiyue', name: '鹿山', county: '高雄市', elevation: 2981 },
];

/**
 * 台灣小百岳完整清單（100 座，依官方編號 001～100）
 */
export const TAIWAN_XIAOBAIYUE: TaiwanPeakEntry[] = [
  { id: 'xby-001', number: 1, group: 'xiaobaiyue', name: '大屯山', county: '臺北市、新北市', elevation: 1092 },
  { id: 'xby-002', number: 2, group: 'xiaobaiyue', name: '七星山', county: '臺北市', elevation: 1120 },
  { id: 'xby-003', number: 3, group: 'xiaobaiyue', name: '大武崙山', county: '基隆市', elevation: 231 },
  { id: 'xby-004', number: 4, group: 'xiaobaiyue', name: '槓子寮山', county: '基隆市', elevation: 163 },
  { id: 'xby-005', number: 5, group: 'xiaobaiyue', name: '觀音山', county: '新北市', elevation: 616 },
  { id: 'xby-006', number: 6, group: 'xiaobaiyue', name: '基隆山', county: '新北市', elevation: 588 },
  { id: 'xby-007', number: 7, group: 'xiaobaiyue', name: '紅淡山', county: '基隆市', elevation: 210 },
  { id: 'xby-008', number: 8, group: 'xiaobaiyue', name: '大崙頭山', county: '臺北市', elevation: 476 },
  { id: 'xby-009', number: 9, group: 'xiaobaiyue', name: '劍潭山', county: '臺北市', elevation: 153 },
  { id: 'xby-010', number: 10, group: 'xiaobaiyue', name: '五分山', county: '新北市', elevation: 757 },
  { id: 'xby-011', number: 11, group: 'xiaobaiyue', name: '姜子寮山', county: '基隆市、新北市', elevation: 729 },
  { id: 'xby-012', number: 12, group: 'xiaobaiyue', name: '汐止大尖山', county: '新北市', elevation: 460 },
  { id: 'xby-013', number: 13, group: 'xiaobaiyue', name: '南港山', county: '臺北市', elevation: 375 },
  { id: 'xby-014', number: 14, group: 'xiaobaiyue', name: '土庫岳', county: '新北市', elevation: 389 },
  { id: 'xby-015', number: 15, group: 'xiaobaiyue', name: '大棟山', county: '新北市、桃園市', elevation: 405 },
  { id: 'xby-016', number: 16, group: 'xiaobaiyue', name: '南勢角山', county: '新北市', elevation: 302 },
  { id: 'xby-017', number: 17, group: 'xiaobaiyue', name: '二格山', county: '臺北市、新北市', elevation: 678 },
  { id: 'xby-018', number: 18, group: 'xiaobaiyue', name: '天上山', county: '新北市', elevation: 430 },
  { id: 'xby-019', number: 19, group: 'xiaobaiyue', name: '福德坑山（鳶山）', county: '新北市', elevation: 321 },
  { id: 'xby-020', number: 20, group: 'xiaobaiyue', name: '獅仔頭山', county: '新北市', elevation: 858 },
  { id: 'xby-021', number: 21, group: 'xiaobaiyue', name: '金面山', county: '桃園市', elevation: 667 },
  { id: 'xby-022', number: 22, group: 'xiaobaiyue', name: '東眼山', county: '桃園市', elevation: 1212 },
  { id: 'xby-023', number: 23, group: 'xiaobaiyue', name: '溪洲山', county: '桃園市', elevation: 577 },
  { id: 'xby-024', number: 24, group: 'xiaobaiyue', name: '石門山', county: '桃園市', elevation: 551 },
  { id: 'xby-025', number: 25, group: 'xiaobaiyue', name: '石牛山', county: '新竹縣、桃園市', elevation: 671 },
  { id: 'xby-026', number: 26, group: 'xiaobaiyue', name: '十八尖山', county: '新竹市', elevation: 130 },
  { id: 'xby-027', number: 27, group: 'xiaobaiyue', name: '飛鳳山', county: '新竹縣', elevation: 423 },
  { id: 'xby-028', number: 28, group: 'xiaobaiyue', name: '李崠山', county: '新竹縣', elevation: 1914 },
  { id: 'xby-029', number: 29, group: 'xiaobaiyue', name: '獅頭山', county: '苗栗縣、新竹縣', elevation: 492 },
  { id: 'xby-030', number: 30, group: 'xiaobaiyue', name: '五指山', county: '新竹縣', elevation: 1062 },
  { id: 'xby-031', number: 31, group: 'xiaobaiyue', name: '鵝公髻山', county: '新竹縣、苗栗縣', elevation: 1579 },
  { id: 'xby-032', number: 32, group: 'xiaobaiyue', name: '向天湖山', county: '苗栗縣', elevation: 1225 },
  { id: 'xby-033', number: 33, group: 'xiaobaiyue', name: '仙山', county: '苗栗縣', elevation: 967 },
  { id: 'xby-034', number: 34, group: 'xiaobaiyue', name: '加里山', county: '苗栗縣', elevation: 2220 },
  { id: 'xby-035', number: 35, group: 'xiaobaiyue', name: '火炎山', county: '苗栗縣', elevation: 602 },
  { id: 'xby-036', number: 36, group: 'xiaobaiyue', name: '關刀山', county: '苗栗縣', elevation: 889 },
  { id: 'xby-037', number: 37, group: 'xiaobaiyue', name: '馬拉邦山', county: '苗栗縣', elevation: 1407 },
  { id: 'xby-038', number: 38, group: 'xiaobaiyue', name: '鐵砧山', county: '臺中市', elevation: 236 },
  { id: 'xby-039', number: 39, group: 'xiaobaiyue', name: '稍來山', county: '臺中市', elevation: 2307 },
  { id: 'xby-040', number: 40, group: 'xiaobaiyue', name: '聚興山', county: '臺中市', elevation: 500 },
  { id: 'xby-041', number: 41, group: 'xiaobaiyue', name: '頭嵙山', county: '臺中市', elevation: 859 },
  { id: 'xby-042', number: 42, group: 'xiaobaiyue', name: '南觀音山', county: '臺中市', elevation: 318 },
  { id: 'xby-043', number: 43, group: 'xiaobaiyue', name: '三汀山', county: '臺中市', elevation: 480 },
  { id: 'xby-044', number: 44, group: 'xiaobaiyue', name: '暗影山', county: '臺中市', elevation: 997 },
  { id: 'xby-045', number: 45, group: 'xiaobaiyue', name: '大橫屏山', county: '臺中市、南投縣', elevation: 1206 },
  { id: 'xby-046', number: 46, group: 'xiaobaiyue', name: '阿罩霧山', county: '臺中市', elevation: 249 },
  { id: 'xby-047', number: 47, group: 'xiaobaiyue', name: '九份二山', county: '南投縣', elevation: 1174 },
  { id: 'xby-048', number: 48, group: 'xiaobaiyue', name: '橫山', county: '彰化縣、南投縣', elevation: 443 },
  { id: 'xby-049', number: 49, group: 'xiaobaiyue', name: '貓囒山', county: '南投縣', elevation: 1020 },
  { id: 'xby-050', number: 50, group: 'xiaobaiyue', name: '集集大山', county: '南投縣', elevation: 1392 },
  { id: 'xby-051', number: 51, group: 'xiaobaiyue', name: '松柏坑山', county: '南投縣、彰化縣', elevation: 430 },
  { id: 'xby-052', number: 52, group: 'xiaobaiyue', name: '後尖山', county: '南投縣', elevation: 1008 },
  { id: 'xby-053', number: 53, group: 'xiaobaiyue', name: '鳳凰山', county: '南投縣', elevation: 1698 },
  { id: 'xby-054', number: 54, group: 'xiaobaiyue', name: '金柑樹山', county: '南投縣', elevation: 2091 },
  { id: 'xby-055', number: 55, group: 'xiaobaiyue', name: '石壁山', county: '雲林縣、嘉義縣', elevation: 1751 },
  { id: 'xby-056', number: 56, group: 'xiaobaiyue', name: '雲嘉大尖山', county: '雲林縣、嘉義縣', elevation: 1305 },
  { id: 'xby-057', number: 57, group: 'xiaobaiyue', name: '梨子腳山', county: '嘉義縣', elevation: 1176 },
  { id: 'xby-058', number: 58, group: 'xiaobaiyue', name: '獨立山', county: '嘉義縣', elevation: 840 },
  { id: 'xby-059', number: 59, group: 'xiaobaiyue', name: '大塔山', county: '嘉義縣', elevation: 2663 },
  { id: 'xby-060', number: 60, group: 'xiaobaiyue', name: '大凍山（奮起湖）', county: '嘉義縣', elevation: 1976 },
  { id: 'xby-061', number: 61, group: 'xiaobaiyue', name: '紅毛埤山', county: '嘉義市', elevation: 150 },
  { id: 'xby-062', number: 62, group: 'xiaobaiyue', name: '白河大凍山', county: '臺南市', elevation: 1241 },
  { id: 'xby-063', number: 63, group: 'xiaobaiyue', name: '崁頭山', county: '臺南市', elevation: 844 },
  { id: 'xby-064', number: 64, group: 'xiaobaiyue', name: '三腳南山', county: '臺南市、嘉義縣', elevation: 1187 },
  { id: 'xby-065', number: 65, group: 'xiaobaiyue', name: '竹子尖山（梅嶺）', county: '臺南市', elevation: 1110 },
  { id: 'xby-066', number: 66, group: 'xiaobaiyue', name: '刣牛湖山（烏山）', county: '臺南市、高雄市', elevation: 799 },
  { id: 'xby-067', number: 67, group: 'xiaobaiyue', name: '大崗山', county: '高雄市', elevation: 312 },
  { id: 'xby-068', number: 68, group: 'xiaobaiyue', name: '大社觀音山', county: '高雄市', elevation: 177 },
  { id: 'xby-069', number: 69, group: 'xiaobaiyue', name: '壽山（柴山）', county: '高雄市', elevation: 356 },
  { id: 'xby-070', number: 70, group: 'xiaobaiyue', name: '旗尾山', county: '高雄市', elevation: 318 },
  { id: 'xby-071', number: 71, group: 'xiaobaiyue', name: '鳴海山', county: '高雄市', elevation: 1411 },
  { id: 'xby-072', number: 72, group: 'xiaobaiyue', name: '美濃月光山', county: '高雄市', elevation: 650 },
  { id: 'xby-073', number: 73, group: 'xiaobaiyue', name: '尾寮山', county: '高雄市、屏東縣', elevation: 1427 },
  { id: 'xby-074', number: 74, group: 'xiaobaiyue', name: '真笠山', county: '屏東縣', elevation: 1166 },
  { id: 'xby-075', number: 75, group: 'xiaobaiyue', name: '笠頂山', county: '屏東縣', elevation: 659 },
  { id: 'xby-076', number: 76, group: 'xiaobaiyue', name: '棚集山', county: '屏東縣', elevation: 899 },
  { id: 'xby-077', number: 77, group: 'xiaobaiyue', name: '巴卡拉阿茲山', county: '屏東縣', elevation: 668 },
  { id: 'xby-078', number: 78, group: 'xiaobaiyue', name: '女仍山', county: '屏東縣', elevation: 804 },
  { id: 'xby-079', number: 79, group: 'xiaobaiyue', name: '高士佛山', county: '屏東縣', elevation: 500 },
  { id: 'xby-080', number: 80, group: 'xiaobaiyue', name: '里龍山', county: '屏東縣', elevation: 1062 },
  { id: 'xby-081', number: 81, group: 'xiaobaiyue', name: '大山母山', county: '屏東縣', elevation: 325 },
  { id: 'xby-082', number: 82, group: 'xiaobaiyue', name: '灣坑頭山（草嶺古道）', county: '宜蘭縣、新北市', elevation: 616 },
  { id: 'xby-083', number: 83, group: 'xiaobaiyue', name: '三角崙山（抹茶山）', county: '宜蘭縣、新北市', elevation: 1029 },
  { id: 'xby-084', number: 84, group: 'xiaobaiyue', name: '鵲子山', county: '宜蘭縣', elevation: 679 },
  { id: 'xby-085', number: 85, group: 'xiaobaiyue', name: '三星山', county: '宜蘭縣', elevation: 2352 },
  { id: 'xby-086', number: 86, group: 'xiaobaiyue', name: '蘭崁山', county: '宜蘭縣', elevation: 1477 },
  { id: 'xby-087', number: 87, group: 'xiaobaiyue', name: '立霧山', county: '花蓮縣', elevation: 1274 },
  { id: 'xby-088', number: 88, group: 'xiaobaiyue', name: '初音山', county: '花蓮縣', elevation: 906 },
  { id: 'xby-089', number: 89, group: 'xiaobaiyue', name: '鯉魚山（花蓮）', county: '花蓮縣', elevation: 601 },
  { id: 'xby-090', number: 90, group: 'xiaobaiyue', name: '月眉山', county: '花蓮縣', elevation: 614 },
  { id: 'xby-091', number: 91, group: 'xiaobaiyue', name: '八里灣山', county: '花蓮縣', elevation: 924 },
  { id: 'xby-092', number: 92, group: 'xiaobaiyue', name: '萬人山', county: '花蓮縣', elevation: 886 },
  { id: 'xby-093', number: 93, group: 'xiaobaiyue', name: '都蘭山', county: '臺東縣', elevation: 1190 },
  { id: 'xby-094', number: 94, group: 'xiaobaiyue', name: '太麻里山', county: '臺東縣', elevation: 1340 },
  { id: 'xby-095', number: 95, group: 'xiaobaiyue', name: '加奈美山', county: '臺東縣', elevation: 780 },
  { id: 'xby-096', number: 96, group: 'xiaobaiyue', name: '巴塱衛山', county: '臺東縣', elevation: 325 },
  { id: 'xby-097', number: 97, group: 'xiaobaiyue', name: '紅頭山（蘭嶼）', county: '臺東縣', elevation: 552 },
  { id: 'xby-098', number: 98, group: 'xiaobaiyue', name: '雲台山（馬祖）', county: '連江縣', elevation: 248 },
  { id: 'xby-099', number: 99, group: 'xiaobaiyue', name: '太武山（金門）', county: '金門縣', elevation: 253 },
  { id: 'xby-100', number: 100, group: 'xiaobaiyue', name: '蛇頭山（澎湖）', county: '澎湖縣', elevation: 20 },
];

export const BAIYUE_REGION_BY_ID: Record<string, BaiyueRegion> = {
  // 玉山群峰 (9)
  'by-001': '玉山群峰',
  'by-003': '玉山群峰',
  'by-004': '玉山群峰',
  'by-005': '玉山群峰',
  'by-009': '玉山群峰',
  'by-025': '玉山群峰',
  'by-038': '玉山群峰',
  'by-069': '玉山群峰',
  'by-100': '玉山群峰',
  // 雪山群峰 (11)
  'by-002': '雪山群峰',
  'by-011': '雪山群峰',
  'by-018': '雪山群峰',
  'by-023': '雪山群峰',
  'by-026': '雪山群峰',
  'by-044': '雪山群峰',
  'by-050': '雪山群峰',
  'by-051': '雪山群峰',
  'by-064': '雪山群峰',
  'by-075': '雪山群峰',
  'by-079': '雪山群峰',
  // 大小霸與武陵四秀 (8)
  'by-024': '大小霸與武陵四秀',
  'by-028': '大小霸與武陵四秀',
  'by-036': '大小霸與武陵四秀',
  'by-049': '大小霸與武陵四秀',
  'by-052': '大小霸與武陵四秀',
  'by-053': '大小霸與武陵四秀',
  'by-084': '大小霸與武陵四秀',
  'by-086': '大小霸與武陵四秀',
  // 南湖與北二段 (14)
  'by-008': '南湖與北二段',
  'by-010': '南湖與北二段',
  'by-014': '南湖與北二段',
  'by-022': '南湖與北二段',
  'by-029': '南湖與北二段',
  'by-031': '南湖與北二段',
  'by-032': '南湖與北二段',
  'by-039': '南湖與北二段',
  'by-060': '南湖與北二段',
  'by-073': '南湖與北二段',
  'by-080': '南湖與北二段',
  'by-081': '南湖與北二段',
  'by-083': '南湖與北二段',
  'by-096': '南湖與北二段',
  // 合歡與奇萊群峰 (15)
  'by-016': '合歡與奇萊群峰',
  'by-020': '合歡與奇萊群峰',
  'by-034': '合歡與奇萊群峰',
  'by-035': '合歡與奇萊群峰',
  'by-037': '合歡與奇萊群峰',
  'by-041': '合歡與奇萊群峰',
  'by-045': '合歡與奇萊群峰',
  'by-056': '合歡與奇萊群峰',
  'by-065': '合歡與奇萊群峰',
  'by-070': '合歡與奇萊群峰',
  'by-076': '合歡與奇萊群峰',
  'by-082': '合歡與奇萊群峰',
  'by-088': '合歡與奇萊群峰',
  'by-089': '合歡與奇萊群峰',
  'by-093': '合歡與奇萊群峰',
  // 能高安東軍與干卓萬 (9)
  'by-040': '能高安東軍與干卓萬',
  'by-043': '能高安東軍與干卓萬',
  'by-055': '能高安東軍與干卓萬',
  'by-062': '能高安東軍與干卓萬',
  'by-063': '能高安東軍與干卓萬',
  'by-068': '能高安東軍與干卓萬',
  'by-087': '能高安東軍與干卓萬',
  'by-094': '能高安東軍與干卓萬',
  'by-095': '能高安東軍與干卓萬',
  // 南三段與郡大西巒 (9)
  'by-015': '南三段與郡大西巒',
  'by-030': '南三段與郡大西巒',
  'by-048': '南三段與郡大西巒',
  'by-059': '南三段與郡大西巒',
  'by-061': '南三段與郡大西巒',
  'by-067': '南三段與郡大西巒',
  'by-071': '南三段與郡大西巒',
  'by-091': '南三段與郡大西巒',
  'by-099': '南三段與郡大西巒',
  // 馬博橫斷與南二段 (17)
  'by-006': '馬博橫斷與南二段',
  'by-007': '馬博橫斷與南二段',
  'by-013': '馬博橫斷與南二段',
  'by-017': '馬博橫斷與南二段',
  'by-019': '馬博橫斷與南二段',
  'by-021': '馬博橫斷與南二段',
  'by-027': '馬博橫斷與南二段',
  'by-033': '馬博橫斷與南二段',
  'by-042': '馬博橫斷與南二段',
  'by-046': '馬博橫斷與南二段',
  'by-047': '馬博橫斷與南二段',
  'by-057': '馬博橫斷與南二段',
  'by-058': '馬博橫斷與南二段',
  'by-074': '馬博橫斷與南二段',
  'by-092': '馬博橫斷與南二段',
  'by-097': '馬博橫斷與南二段',
  'by-098': '馬博橫斷與南二段',
  // 南橫與北大武 (8)
  'by-012': '南橫與北大武',
  'by-054': '南橫與北大武',
  'by-066': '南橫與北大武',
  'by-072': '南橫與北大武',
  'by-077': '南橫與北大武',
  'by-078': '南橫與北大武',
  'by-085': '南橫與北大武',
  'by-090': '南橫與北大武',
};

export function getBaiyueRegion(peakId: string): BaiyueRegion {
  return BAIYUE_REGION_BY_ID[peakId] ?? '合歡與奇萊群峰';
}

export function findBaiyueIdByPeakInfo(peak?: PeakInfo | null): string | null {
  if (!peak || peak.group !== 'baiyue') return null;
  if (typeof peak.number === 'number') {
    const byNum = TAIWAN_BAIYUE.find((p) => p.number === peak.number);
    if (byNum) return byNum.id;
  }
  const byName = TAIWAN_BAIYUE.find((p) => p.name === peak.name);
  return byName?.id ?? null;
}

export function peakEntryToInfo(entry: TaiwanPeakEntry): PeakInfo {
  return {
    group: entry.group,
    name: entry.name,
    county: entry.county,
    elevation: entry.elevation,
    number: entry.number,
  };
}

export function formatPeakBadge(peak: PeakInfo): string {
  const prefix =
    peak.group === 'baiyue'
      ? '百岳'
      : peak.group === 'xiaobaiyue'
        ? '小百岳'
        : '山岳';
  const elev = peak.elevation ? ` ${peak.elevation.toLocaleString('zh-TW')}m` : '';
  return `${prefix}｜${peak.name}${elev}`;
}
