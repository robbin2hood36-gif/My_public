import torch
from transformers import T5Tokenizer,T5EncoderModel,T5TokenizerFast
from prompts_ltx import P
tok=T5TokenizerFast.from_pretrained('models/t5')
te=T5EncoderModel.from_pretrained('models/t5',dtype=torch.bfloat16,low_cpu_mem_usage=True).eval()
o={}
with torch.no_grad():
    for k,p in P.items():
        i=tok(p,padding='max_length',max_length=256,truncation=True,add_special_tokens=True,return_tensors='pt')
        o[k]=(te(i.input_ids,attention_mask=i.attention_mask)[0].clone(),i.attention_mask);print(k,o[k][0].shape,int(i.attention_mask.sum()),o[k][0].float().std().item(),flush=True)
torch.save(o,'emb/ltx.pt')
