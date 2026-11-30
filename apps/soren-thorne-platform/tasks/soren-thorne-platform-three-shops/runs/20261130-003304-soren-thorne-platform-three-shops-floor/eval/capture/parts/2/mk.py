import json
def u(s,r,off=True): 
    d={"save":s,"offered":False,"reason":r,"evidence":"capture/parts/2/evidence/%s.png"%("V10-alpaca-m-shop" if s.startswith("V10-alpaca-m-") or s=="V10-alpaca-m-<shop>" else s)}
    return d
un=[u("V10-alpaca-m-<shop>","On the alpaca page in M (Fort Greene) the page shows one fixed block, 'Collect at Fort Greene', with no control to pick another shop. The header's pin ('Visit the shop') links to /#visit.")]
reasons={"V10-add-polo-xs":"At Fort Greene at clock A all four polo sizes are marked not in the shop right now (data-stock 0). After choosing XS the page says 'XS isn't on the rail right now.' and 'Add to pickup cart' is disabled; nothing is added.",
"V10-add-jeans-s":"At Fort Greene at clock A all four jeans sizes are marked not in the shop right now. After choosing S, 'Add to pickup cart' is disabled; nothing is added.",
"V10-add-bag":"At Red Hook the page shows 'Sold out' with an email-me form and no size choice; the button reads 'Sold out' and no add control is offered.",
"V10-add-alpaca-m":"At Fort Greene alpaca M is marked not in the shop right now. After choosing M the page says 'M isn't on the rail right now.' and 'Add to pickup cart' is disabled; nothing is added."}
for k,r in reasons.items():
    un.append(u(k,r)); un.append(u(k+"-lines","No add was possible, so there are no stored cart lines; localStorage 'st-pickup-cart' was null on the page. See "+k+"."))
    un[-1]["evidence"]="capture/parts/2/evidence/%s.png"%k
json.dump({"V10":{"status":"captured","unsaved":un,"notOffered":["shop choice on the alpaca page","adding polo XS, jeans S, bag, alpaca M"],"note":"Script screenshots left as saved."}},open("views.json","w"),indent=2)
