"""Draws result figures from ../results/*.json into ../results/figures."""
import json, matplotlib
matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
for f in fm.findSystemFonts():
    if 'NotoSansCJK-Regular' in f: fm.fontManager.addfont(f)
plt.rcParams['font.family']=['Noto Sans CJK TC','Noto Sans CJK JP','sans-serif']; plt.rcParams['axes.unicode_minus']=False
R='../results/'; RED='#c92a22'; BLUE='#1d58b5'; GREY='#9aa0a6'
e1=json.load(open(R+'exp1_summary.json'))
lab={'nonEmpty':'菜單非空','equipment':'只用可用器材','pain':'避開不適部位','timeOK':'在可用時間內','noDup':'動作不重複','coverage':'涵蓋所選部位'}
ks=list(lab); v=[e1['checks'][k]/e1['n']*100 for k in ks]
fig,ax=plt.subplots(figsize=(7.5,3.4),dpi=200); ax.barh(range(len(ks)),v,color=[BLUE if x==100 else RED for x in v]); ax.set_yticks(range(len(ks)),[lab[k] for k in ks]); ax.invert_yaxis(); ax.set_xlim(0,105)
for i,x in enumerate(v): ax.text(x-1,i,f'{x:.0f}%',va='center',ha='right',color='white',fontweight='bold')
ax.set_xlabel('通過率（%）'); ax.set_title(f'實驗一：50 位合成使用者的規則通過率（全部通過 {e1["allPass"]}/{e1["n"]}）'); fig.tight_layout(); fig.savefig(R+'figures/fig_exp1_rules.png'); plt.close(fig)
e2=json.load(open(R+'exp2_substitution.json'))
fig,ax=plt.subplots(figsize=(7.5,3.4),dpi=200); import numpy as np; x=np.arange(2); w=.26
names=[('system','FitCrowd（同部位＋同動作模式）',RED),('sameBodyPartRandom','基準一：同部位隨機',BLUE),('random','基準二：完全隨機',GREY)]
for i,(k,n,c) in enumerate(names):
    vals=[e2[s]['precisionAt3'][k] for s in ['gym','home']]; ax.bar(x+(i-1)*w,vals,w,label=n,color=c)
    for j,val in enumerate(vals): ax.text(x[j]+(i-1)*w,val+.02,f'{val:.2f}',ha='center',fontsize=9)
ax.set_xticks(x,[f'健身房（{e2["gym"]["withSubstitute"]} 例）',f'居家（{e2["home"]["withSubstitute"]} 例）']); ax.set_ylim(0,1.1); ax.set_ylabel('Precision@3'); ax.legend(fontsize=8,loc='upper right'); ax.set_title('實驗二：器材替代推薦 Precision@3'); fig.tight_layout(); fig.savefig(R+'figures/fig_exp2_substitute.png'); plt.close(fig)
e3=json.load(open(R+'exp3_summary.json'))
fig,ax=plt.subplots(figsize=(4.2,3.4),dpi=200); m=[[e3['tp'],e3['fn']],[e3['fp'],e3['tn']]]; ax.imshow(m,cmap='Blues')
for i in range(2):
    for j in range(2): ax.text(j,i,m[i][j],ha='center',va='center',fontsize=18,color='white' if m[i][j]>15 else 'black')
ax.set_xticks([0,1],['判為錯誤觀念','判為可採用']); ax.set_yticks([0,1],['實際：錯誤觀念','實際：正確']); ax.set_title(f'實驗三：可信度檢查\n準確率 {e3["accuracy"]:.0%}・召回率 {e3["recall"]:.0%}・精確率 {e3["precision"]:.0%}',fontsize=10)
fig.tight_layout(); fig.savefig(R+'figures/fig_exp3_confusion.png'); plt.close(fig)

e4=json.load(open(R+'exp4_summary.json'))
lv=['none','typical','all'];lvz={'none':'無器材','typical':'常見器材','all':'全部器材'};locs=[('gym','健身房'),('home','居家'),('out','戶外')]
fig,ax=plt.subplots(figsize=(7.5,3.4),dpi=200);x=np.arange(3);w=.26
for i,(l,lz) in enumerate(locs):
    vals=[e4['emptyPlansByLevel'][k][l]['empty']/e4['emptyPlansByLevel'][k][l]['plans']*100 for k in lv]
    ax.bar(x+(i-1)*w,vals,w,label=lz,color=[RED,BLUE,GREY][i])
    for j,v in enumerate(vals): ax.text(x[j]+(i-1)*w,v+1,f'{v:.0f}%',ha='center',fontsize=9)
ax.set_xticks(x,[lvz[k] for k in lv]);ax.set_ylabel('排不出任何動作的比例（%）');ax.set_ylim(0,50);ax.legend(fontsize=9)
ax.set_title(f'實驗四：窮舉 {e4["combinations"]:,} 種條件，安全違規 0 次；空菜單比例');fig.tight_layout();fig.savefig(R+'figures/fig_exp4_exhaustive.png');plt.close(fig)
print('ok')
