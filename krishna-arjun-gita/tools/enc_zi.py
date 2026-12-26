import torch,sys,time
from transformers import AutoTokenizer,AutoModel
from prompts_zi import P
M='models/zi/'
tok=AutoTokenizer.from_pretrained(M+'tokenizer')
te=AutoModel.from_pretrained(M+'text_encoder',dtype=torch.bfloat16,low_cpu_mem_usage=True).eval()
out={}
with torch.no_grad():
    for k,p in P.items():
        s=tok.apply_chat_template([{'role':'user','content':p}],tokenize=False,add_generation_prompt=True,enable_thinking=True)
        i=tok(s,return_tensors='pt',truncation=True,max_length=512)
        h=te(input_ids=i.input_ids,attention_mask=i.attention_mask,output_hidden_states=True).hidden_states[-2][0]
        out[k]=h.clone();print(k,h.shape,flush=True)
torch.save(out,'emb/zi.pt')
