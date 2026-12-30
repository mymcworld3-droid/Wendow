import bpy, math, os
from pathlib import Path
from mathutils import Vector
D=Path(__file__).resolve().parents[1]/'assets'
def clear():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 for m in list(bpy.data.materials):bpy.data.materials.remove(m)
def material(n,c,rough=.64,metal=0,em=0):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=em;return m
def box(n,loc,dim,mat,bevel=.035,parent=None,bone=None,rot=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name='Mesh_'+n;o.dimensions=dim
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat)
 if bevel:
  b=o.modifiers.new('soft corners','BEVEL');b.width=bevel;b.segments=4;bpy.ops.object.modifier_apply(modifier=b.name)
  for poly in o.data.polygons:poly.use_smooth=True
  wn=o.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL');wn.keep_sharp=True;bpy.ops.object.modifier_apply(modifier=wn.name)
 if rot:o.rotation_euler=rot
 if parent:
  if bone:
   g=o.vertex_groups.new(name=bone);g.add(list(range(len(o.data.vertices))),1,'REPLACE');mod=o.modifiers.new('Rigid skin','ARMATURE');mod.object=parent;o.parent=parent
  else:
   bpy.context.view_layer.update();world=o.matrix_world.copy();o.parent=parent;o.matrix_world=world
 return o
def cyl(n,loc,r,depth,ma,axis='Z',parent=None,verts=16):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=depth,location=loc)
 o=bpy.context.object;o.name=n;o.data.materials.append(ma)
 if axis=='X':o.rotation_euler.y=math.pi/2
 if axis=='Y':o.rotation_euler.x=math.pi/2
 if parent:
  bpy.context.view_layer.update();w=o.matrix_world.copy();o.parent=parent;o.matrix_world=w
 return o
def empty(n,loc,parent=None):
 o=bpy.data.objects.new(n,None);bpy.context.collection.objects.link(o);o.location=loc
 if parent:
  bpy.context.view_layer.update();w=o.matrix_world.copy();o.parent=parent;o.matrix_world=w
 return o
def export(n):
 bpy.ops.wm.save_as_mainfile(filepath=str(D/(n+'.blend')))
 bpy.ops.export_scene.gltf(filepath=str(D/(n+'.glb')),export_format='GLB',export_yup=True,export_animations=False)
def bind(o,rig,bone):
 g=o.vertex_groups.new(name=bone);g.add(list(range(len(o.data.vertices))),1,'REPLACE');mod=o.modifiers.new('Rigid skin','ARMATURE');mod.object=rig;o.parent=rig
def oval(n,loc,dim,ma,r,bone):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=loc);o=bpy.context.object;o.name='Mesh_'+n;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.append(ma)
 for poly in o.data.polygons:poly.use_smooth=True
 bind(o,r,bone);return o
def lock(n,points,widths,depths,ma,r,bone='Head'):
 # sculpted tapered hair volume with an elliptical section; overlapping locks make the silhouette layered
 verts=[];faces=[];N=22;K=12
 A,B,C,D=[Vector(v) for v in points]
 for i in range(N+1):
  t=i/N;u=1-t;v=u**3*A+3*u*u*t*B+3*u*t*t*C+t**3*D
  tangent=(3*u*u*(B-A)+6*u*t*(C-B)+3*t*t*(D-C)).normalized()
  axis=Vector((0,-1,0));side=tangent.cross(axis).normalized();normal=side.cross(tangent).normalized()
  k=min(2,int(t*3));f=t*3-k
  w=widths[k]*(1-f)+widths[k+1]*f;d=depths[k]*(1-f)+depths[k+1]*f
  for j in range(K):
   theta=j*2*math.pi/K;verts.append(v+side*(w*math.cos(theta))+normal*(d*math.sin(theta)))
 for i in range(N):
  for j in range(K):faces.append((i*K+j,i*K+(j+1)%K,(i+1)*K+(j+1)%K,(i+1)*K+j))
 faces.extend([tuple(range(K-1,-1,-1)),tuple(N*K+j for j in range(K))])
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('Mesh_'+n,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(ma)
 for poly in mesh.polygons:poly.use_smooth=True
 bind(o,r,bone);return o

def thread(n,points,radius,ma,parent,bone=None):
 # Rounded tubes for original decorative stitching and jewellery.
 cv=bpy.data.curves.new(n,'CURVE');cv.dimensions='3D';cv.resolution_u=8;cv.bevel_depth=radius;cv.bevel_resolution=2
 sp=cv.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
 for p,co in zip(sp.bezier_points,points):
  p.co=co;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
 ob=bpy.data.objects.new('Detail_'+n,cv);bpy.context.collection.objects.link(ob);ob.data.materials.append(ma)
 bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob;bpy.ops.object.convert(target='MESH');ob=bpy.context.object
 for poly in ob.data.polygons:poly.use_smooth=True
 if bone:bind(ob,parent,bone)
 else:
  bpy.context.view_layer.update();w=ob.matrix_world.copy();ob.parent=parent;ob.matrix_world=w
 return ob
def gem(n,loc,dim,ma,rig,bone):
 ob=box(n,loc,dim,ma,.008,rig,bone,(0,math.pi/4,0))
 return ob
def soft_limb(name,x,rings,joint,upper,lower,ma,rig):
 # One rounded-square tube, with continuously blended weights through the elbow/knee.
 K=16;verts=[];faces=[]
 for z,rx,ry in rings:
  for j in range(K):
   a=2*math.pi*j/K;co=math.cos(a);si=math.sin(a)
   verts.append((x+rx*math.copysign(abs(co)**.40,co),ry*math.copysign(abs(si)**.40,si),z))
 for i in range(len(rings)-1):
  for j in range(K):faces.append((i*K+j,(i+1)*K+j,(i+1)*K+(j+1)%K,i*K+(j+1)%K))
 faces.append(tuple(range(K)));faces.append(tuple((len(rings)-1)*K+j for j in reversed(range(K))))
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('Mesh_'+name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(ma)
 for f in mesh.polygons:f.use_smooth=True
 g1=o.vertex_groups.new(name=upper);g2=o.vertex_groups.new(name=lower)
 for i,(z,rx,ry) in enumerate(rings):
  f=max(0,min(1,(joint+.11-z)/.22));f=f*f*(3-2*f);ids=list(range(i*K,(i+1)*K))
  if f<1:g1.add(ids,1-f,'REPLACE')
  if f>0:g2.add(ids,f,'REPLACE')
 mod=o.modifiers.new('Weighted articulation','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=True;o.parent=rig
 return o

# V14: a gently rounded cylindrical head, not a bevelled cube.
# The same cross-section and ring profile are used by the Three.js face mesh.
HEAD_RINGS=[(1.910,.18),(1.935,.70),(1.960,.86),(1.990,.94),(2.035,.985),(2.090,1),(2.22,1),(2.42,1),(2.50,.99),(2.56,.945),(2.605,.84),(2.635,.62),(2.650,.18)]
HEAD_POWER=2.45
def cylinder_head(ma,rig):
 N=64;verts=[];faces=[]
 for z,scale in HEAD_RINGS:
  for j in range(N):
   a=j*math.tau/N;co=math.cos(a);si=math.sin(a)
   verts.append((.425*scale*math.copysign(abs(co)**(2/HEAD_POWER),co),.355*scale*math.copysign(abs(si)**(2/HEAD_POWER),si),z))
 for i in range(len(HEAD_RINGS)-1):
  for j in range(N):faces.append((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j))
 faces.extend([tuple(range(N-1,-1,-1)),tuple((len(HEAD_RINGS)-1)*N+j for j in range(N))])
 mesh=bpy.data.meshes.new('Rounded cylindrical head');mesh.from_pydata(verts,[],faces);mesh.update()
 o=bpy.data.objects.new('Mesh_head',mesh);bpy.context.collection.objects.link(o);o.data.materials.append(ma)
 for poly in mesh.polygons:poly.use_smooth=True
 bind(o,rig,'Head')
 return o
def face_front(x,z):
 for (a,r),(b,q) in zip(HEAD_RINGS,HEAD_RINGS[1:]):
  if a<=z<=b:
   v=r+(q-r)*(z-a)/(b-a);break
 else:v=1
 return -.355*v*max(.002,1-(abs(x)/(.425*v))**HEAD_POWER)**(1/HEAD_POWER)
def garment_details(r,rich,yun,cloth,light,edge,under,accent,gemmat,silver,hair):
 # All appliques and jewellery use the same bones as the garment they sit on.
 # Original designs: tide scrolls (Meng), lotus petals (Yun), utilitarian seam
 #work (Lu). Unlike painted decals, bevelled edges catch real light.
 existing=set(bpy.context.scene.objects)
 brass=material('aged gold relief',(.74,.48,.13),.37,.66) if rich else material('brushed pale metal',(.74,.58,.24) if yun else (.43,.34,.18),.47,.52)
 dark=material('deep collar binding',(.025,.07,.16) if rich else (.37,.39,.57) if yun else (.045,.065,.105),.61)
 silk=material('silk facing',(.15,.31,.52) if rich else (.79,.81,.88) if yun else (.12,.18,.28),.48)
 shade=material('tonal woven embroidery',(.15,.28,.41) if rich else (.54,.60,.73) if yun else (.24,.31,.42),.59)
 glow=material('raised embroidered thread',(.91,.69,.30) if rich else (.80,.81,.92) if yun else (.49,.44,.31),.46,.2 if rich else 0)
 cord=material('braided silk cord',(.12,.52,.59) if rich else (.55,.46,.70) if yun else (.28,.24,.18),.67)
 pearl=material('mother of pearl',(.91,.86,.75),.23,.13)
 jade=material('carved jade',(.12,.56,.43) if rich else (.51,.36,.71),.24,.15)
 def p(n,loc,dim,ma,bn,bev=.012,rot=None):return box('V16_'+n,loc,dim,ma,bev,r,bn,rot)
 def bead(n,loc,dim,ma,bn):return oval('V16_'+n,loc,dim,ma,r,bn)
 def patch(n,pts,y,ma,bn,thick=.025,bev=.006):
  # Shaped fabric piece seen front-on: solid edges and tapered hems.
  k=len(pts);verts=[(x,y,z) for x,z in pts]+[(x,y+thick,z) for x,z in pts]
  faces=[tuple(range(k)),tuple(range(2*k-1,k-1,-1))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)]
  m=bpy.data.meshes.new(n);m.from_pydata(verts,[],faces);m.update()
  o=bpy.data.objects.new('V16_'+n,m);bpy.context.collection.objects.link(o);o.data.materials.append(ma)
  bpy.context.view_layer.objects.active=o;o.select_set(True)
  if bev:
   mod=o.modifiers.new('folded fabric edge','BEVEL');mod.width=bev;mod.segments=2
   bpy.ops.object.modifier_apply(modifier=mod.name)
  bind(o,r,bn);return o
 def paths(n,lines,radius,ma,bn):
  # Many continuous embroidered threads in a single mesh, no separate draw calls.
  v=[];f=[];K=7
  for line in lines:
   if len(line)<2:continue
   coords=[Vector(el) for el in line];ix=len(v)
   for i,c in enumerate(coords):
    d=coords[min(i+1,len(coords)-1)]-coords[max(0,i-1)]
    if d.length<1e-8:d=Vector((1,0,0))
    d.normalize();a=d.cross(Vector((0,1,0)))
    if a.length<.05:a=d.cross(Vector((1,0,0)))
    a.normalize();b=d.cross(a).normalized()
    for j in range(K):
     t=math.tau*j/K;v.append(c+radius*(a*math.cos(t)+b*math.sin(t)))
   for i in range(len(coords)-1):
    for j in range(K):f.append((ix+i*K+j,ix+i*K+(j+1)%K,ix+(i+1)*K+(j+1)%K,ix+(i+1)*K+j))
   f += [tuple(ix+j for j in reversed(range(K))),tuple(ix+(len(coords)-1)*K+j for j in range(K))]
  m=bpy.data.meshes.new(n);m.from_pydata(v,[],f);m.update()
  o=bpy.data.objects.new('V16_'+n,m);bpy.context.collection.objects.link(o);o.data.materials.append(ma)
  for face in m.polygons:face.use_smooth=True
  bind(o,r,bn);return o
 def xz(pts,y):return [(x,y,z) for x,z in pts]
 def arc(cx,cz,rx,rz,y,start=0,end=math.tau,n=24):return [(cx+rx*math.cos(start+(end-start)*i/n),y,cz+rz*math.sin(start+(end-start)*i/n)) for i in range(n+1)]
 def petal(cx,cz,w,h,y,ang):
  rr=[]
  for k in range(31):
   t=math.tau*k/30;u=w*math.sin(t)*(.55+.45*math.sin(t*.5));vv=h*(.5-.5*math.cos(t))
   rr.append((cx+u*math.cos(ang)+vv*math.sin(ang),y,cz-u*math.sin(ang)+vv*math.cos(ang)))
  return rr
 def cloud(cx,cz,s,y,sgn=1):
  # A cloud curl, followed by a long slender tail.
  out=[]
  for j in range(38):
   t=j/37;a=math.tau*1.15*t;rad=s*(.19+.81*t)
   out.append((cx+sgn*rad*math.cos(a),y,cz+rad*.59*math.sin(a)))
  out.extend([(cx+sgn*s*1.27,y,cz+s*.31),(cx+sgn*s*1.55,y,cz+s*.18)])
  return out
 # Fitted contrast fabric behind the lapels, with a waist-point rather than a rectangular block.
 for side in [-1,1]:
  pts=[(.46*side,1.86),(.30*side,1.90),(.13*side,1.59),(.24*side,1.34),(.34*side,1.31),(.45*side,1.34),(.47*side,1.39)]
  patch('tailored_facing',pts,-.323,silk,'Torso',.022,.012)
  paths('facing_edge',[xz([(.46*side,1.85),(.47*side,1.39),(.45*side,1.34),(.34*side,1.31),(.25*side,1.34)],-.331)],.006,shade,'Torso')
  # Piped seams along the sides, not across the closing collar.
  paths('vertical_side_seams',[xz([(.48*side,1.39),(.48*side,1.69),(.46*side,1.86)],-.307)],.008,dark,'Torso')
 # Fine doubled stitched line on actual diagonal outer collar, with a slim contrast edge.
 A=(.25,1.93);B=(-.31,1.25)
 dx=B[0]-A[0];dz=B[1]-A[1];ln=math.hypot(dx,dz);nx=-dz/ln;nz=dx/ln
 for off,ma,rad in [(-.061,dark,.009),(.061,glow,.008),(.037,accent,.005)]:
  paths('collar_piping',[xz([(A[0]+nx*off,A[1]+nz*off),(B[0]+nx*off,B[1]+nz*off)],-.399)],rad,ma,'Torso')
 if rich or yun:
  stitches=[]
  for k in range(19):
   t=.045+k*.047;u=.018
   stitches.append(xz([(A[0]+dx*t+nx*.044,A[1]+dz*t+nz*.044),(A[0]+dx*(t+u)+nx*.044,A[1]+dz*(t+u)+nz*.044)],-.411))
  paths('lapel_topstitch',stitches,.0036,glow,'Torso')
 # Individually patterned outer shoulder pieces and ornamental chest embroidery.
 if rich:
  for side in [-1,1]:
   pp=[(side*.29,1.91),(side*.47,1.93),(side*.52,1.79),(side*.43,1.68),(side*.29,1.77)]
   patch('angular_brocade_epaulette',pp,-.349,cloth,'Torso',.04)
   paths('epaulette_gilt_border',[xz(pp+[pp[0]],-.362)],.009,glow,'Torso')
   lines=[cloud(side*.39,1.825,.045,-.379,side),cloud(side*.39,1.45,.055,-.342,side),cloud(side*.33,1.39,.045,-.342,side),cloud(side*.42,1.55,.043,-.342,side)]
   paths('tide_scroll_embroidery',lines,.008,glow,'Torso')
   bead('tiny_gold_stud',(side*.385,-.377,1.78),(.032,.022,.032),brass,'Torso')
  # Shaped waist plaque with rim, carved inset, small bordering rivets.
  pp=[(-.19,1.205),(-.13,1.245),(.13,1.245),(.19,1.205),(.19,1.13),(.13,1.09),(-.13,1.09),(-.19,1.13)]
  patch('gold_belt_plaque',pp,-.39,brass,'Pelvis',.05,.009)
  patch('blue_enamel_belt',[(-.145,1.195),(-.10,1.223),(.10,1.223),(.145,1.195),(.145,1.14),(-.145,1.14)],-.410,dark,'Pelvis',.025,.007)
  bead('oval_belt_jewel',(0,-.44,1.175),(.12,.065,.079),jade,'Pelvis')
  for x in [-.28,.28,-.43,.43]:
   bead('belt_rivet',(x,-.367,1.16),(.043,.027,.043),brass,'Pelvis')
  # A light jade drop and knotted silk tassel follows the thigh, preserving seated poses.
  paths('jade_hanging_cord',[xz([(.33,1.12),(.37,1.07),(.32,1.02)],-.345)],.010,cord,'Leg_L')
  bead('carved_jade_drop',(.32,-.328,.981),(.114,.048,.13),jade,'Leg_L')
  paths('jade_drop_carving',[arc(.32,.982,.037,.042,-.356),xz([(.31,.94),(.34,.985),(.30,1.02)],-.359)],.004,pearl,'Leg_L')
  bead('tassel_knot',(.32,-.333,.90),(.05,.040,.048),brass,'Leg_L')
  paths('silk_tassel', [xz([(.32+(i-3)*.007,.887),(.32+(i-3)*.013,.825),(.32+(i-3)*.015,.79)],-.334) for i in range(7)],.005,cord,'Leg_L')
 elif yun:
  # Fine petal patterns on her chest: deliberately restrained and asymmetrical in scale.
  for side in [-1,1]:
   pp=[(.29*side,1.914),(.46*side,1.89),(.5*side,1.78),(.36*side,1.74)]
   patch('moon_silk_shoulder',pp,-.34,under,'Torso',.028)
   paths('shoulder_silver_weave',[xz(pp+[pp[0]],-.354)],.006,silver,'Torso')
   lines=[petal(side*.365,1.40,.026,.13,-.345,side*math.radians(a)) for a in [-34,0,34]]
   lines += [arc(side*.365,1.425,.062,.028,-.345,.06,math.pi-.06)]
   paths('lotus_chest embroidery',lines,.0055,shade,'Torso')
  # Sculpted flower buckle, violet silk center and pearl seed.
  for i in range(6):
   theta=i*math.tau/6
   x=.054*math.cos(theta);z=1.16+.048*math.sin(theta)
   bead('silver_buckle_petal',(x,-.39,z),(.065,.029,.045),silver,'Pelvis')
  bead('lotus_heart',(0,-.413,1.16),(.065,.038,.065),jade,'Pelvis')
  paths('sash_silver_stitch',[xz([(-.43,1.198),(-.19,1.198)],-.365),xz([(.19,1.198),(.43,1.198)],-.365),xz([(-.43,1.121),(-.19,1.121)],-.365),xz([(.19,1.121),(.43,1.121)],-.365)],.006,silver,'Pelvis')
  paths('braided_sash_cord',[xz([(.29,1.14),(.34,1.06),(.27,1.01)],-.34)],.010,cord,'Leg_L')
  bead('violet_sash_bead',(.27,-.34,.99),(.052,.04,.063),jade,'Leg_L')
  paths('sash_fine_tassels',[xz([(.27+(i-2)*.007,.963),(.28+(i-2)*.012,.908),(.29+(i-2)*.015,.865)],-.341) for i in range(5)],.0045,cord,'Leg_L')
 else:
  # Functional travel robes: visible hand-sewn seams, braided leather belt, wooden toggle.
  for side in [-1,1]:
   lines=[xz([(.444*side,1.38+i*.044),(.427*side,1.397+i*.044)],-.337) for i in range(10)]
   paths('hand_sewn_seams',lines,.0045,glow,'Torso')
  p('leather_belt_plate',(0,-.329,1.16),(.86,.042,.12),dark,'Pelvis',.015)
  paths('double_belt_seam',[xz([(-.42,1.204),(.42,1.204)],-.357),xz([(-.42,1.118),(.42,1.118)],-.357)],.006,glow,'Pelvis')
  p('bronze_travel_buckle',(0,-.361,1.16),(.19,.045,.14),brass,'Pelvis',.017)
  p('belt_buckle_center',(0,-.389,1.16),(.13,.025,.078),dark,'Pelvis',.008)
  p('belt_pin',(.01,-.411,1.16),(.12,.018,.022),brass,'Pelvis',.004)
  # A modest cloth pocket rather than rich jewellery.
  pocket=[(-.45,1.08),(-.27,1.08),(-.25,.945),(-.28,.902),(-.42,.902),(-.46,.945)]
  patch('traveller_pouch',pocket,-.402,dark,'Leg_R',.066,.016)
  paths('pouch_stitch',[xz(pocket+[pocket[0]],-.411)],.005,glow,'Leg_R')
  p('pouch_flap',(-.355,-.422,1.043),(.21,.04,.075),silk,'Leg_R',.017)
  bead('pouch_closure',(-.355,-.45,1.023),(.037,.026,.037),brass,'Leg_R')
 # V21 additional original costume detail, fitted to existing moving bones.
 if rich:
  # Tall cyan-edged shoulder panels and a drawn gold botanical sprig.
  for side in [-1,1]:
   pp=[(.28*side,1.95),(.48*side,1.95),(.55*side,1.84),(.48*side,1.70),(.32*side,1.77)]
   patch('V21 tailored shoulder silk',pp,-.377,cloth,'Torso',.035)
   paths('V21 cyan shoulder binding',[xz(pp+[pp[0]],-.391)],.009,accent,'Torso')
   paths('V21 shoulder crest',[petal(.414*side,1.78,.021,.092,-.397,side*a) for a in [-.85,-.3,.3,.85]],.005,glow,'Torso')
  stem=[(.24,1.36),(.30,1.44),(.34,1.55),(.37,1.65),(.39,1.73)]
  lines=[xz(stem,-.365)]
  for u,z,a in [( .29,1.44,-.8),(.32,1.50,.9),(.34,1.56,-.70),(.36,1.61,.67),(.38,1.67,-.46)]:
   lines.append(petal(u,z,.023,.083,-.366,a))
  paths('V21 gold leaf embroidery',lines,.0065,glow,'Torso')
  # Collar has a small knotted ornamental closure, not a large buckle.
  paths('V21 pale collar knot',[arc(-.044,1.914,.027,.021,-.401),arc(.044,1.914,.027,.021,-.401),xz([(-.044,1.914),(0,1.895),(.044,1.914)],-.405)],.006,pearl,'Torso')
  bead('V21 tiny collar pearl',(0,-.416,1.895),(.026,.024,.026),pearl,'Torso')
  for side in [-1,1]:
   paths('V21 white sleeve cyan edging',[xz([(.63*side-.175,1.28),(.63*side+.175,1.28)],-.273),xz([(.63*side-.175,1.32),(.63*side+.175,1.32)],-.273)],.008,accent,'Forearm_L' if side>0 else 'Forearm_R')
 elif yun:
  # Pale floral quilting on silk, silver-blue neckline and hanging bead.
  for side in [-1,1]:
   paths('V21 silk lotus border',[petal(.36*side,1.51,.027,.15,-.35,a) for a in [-.55,0,.55]],.0048,silver,'Torso')
  paths('V21 silk waist drape',[xz([(-.34,1.12),(-.18,1.065),(0,1.103),(.20,1.053),(.34,1.12)],-.382)],.0055,silver,'Pelvis')
 else:
  # Restrained gold braid above the practical slate-blue travel coat.
  paths('V21 braided shoulder cord',[xz([(-.43,1.87),(-.38,1.82),(-.36,1.73),(-.30,1.65)],-.368)],.009,glow,'Torso')
  paths('V21 dark collar binding',[xz([(.26,1.94),(.12,1.79),(-.03,1.61)],-.407)],.009,dark,'Torso')
 # Tailored wrist bindings and hems. All details are rigid to the local forearm/thigh/foot.
 for side,x in [('L',1),('R',-1)]:
  ax=.63*x;lx=.245*x;arm='Forearm_'+side;leg='Leg_'+side;foot='Foot_'+side
  # Layered cuff edges with narrow darker piping and micro-embroidery.
  for z in [1.065,1.142]:
   p('cuff_binding_'+side,(ax,0,z),(.404,.536,.025),dark,arm,.008)
  if rich or yun:
   lines=[]
   for i in range(4):
    cx=ax+(i-1.5)*.083
    lines.append(xz([(cx-.029,1.091),(cx,1.122),(cx+.029,1.091),(cx,1.071),(cx-.029,1.091)],-.276))
   paths('cuff_brocade_'+side,lines,.005,glow,arm)
  else:
   paths('cuff_seam_'+side,[xz([(ax-.16+i*.046,1.113),(ax-.14+i*.046,1.088)],-.274) for i in range(7)],.004,glow,arm)
  if not yun:
   # Two layered tapering skirt faces. End above the knee so it still bends.
   pp=[(lx-.205,1.073),(lx+.205,1.073),(lx+.215,.805),(lx+.17,.759),(lx+.07*x,.725),(lx-.17,.759),(lx-.215,.805)]
   y=-.332 if yun else -.303
   patch('tapered_outer_robe_'+side,pp,y,light if rich else under if yun else cloth,leg,.035,.013)
   pp2=[(lx-.14,1.031),(lx+.14,1.031),(lx+.153,.831),(lx+.09,.791),(lx,.773),(lx-.09,.791),(lx-.153,.831)]
   patch('silk_inner_skirt_'+side,pp2,y-.038,under if rich or yun else silk,leg,.024,.008)
   paths('hem_piped_border_'+side,[xz(pp[1:]+[pp[0]],y-.009),xz(pp2[1:]+[pp2[0]],y-.047)],.0055,glow if rich or yun else shade,leg)
   if rich or yun:
    lines=[]
    for z in [.82,.90]:
     if rich:lines.append(cloud(lx,z,.045,y-.052,x))
     else:
      lines.extend(petal(lx,z-.015,.014,.049,y-.052,math.radians(a)) for a in [-37,0,37])
    paths('tide_or_lotus_hem_'+side,lines,.0048,shade,leg)
   else:
    paths('lower_robe_stitch_'+side,[xz([(lx-.17,.8+i*.04),(lx-.15,.81+i*.04)],y-.017) for i in range(6)],.004,glow,leg)
  # Toe cap and crossed boot bindings.
  for z in [.135,.20]:
   p('boot_piping_'+side,(lx,-.093,z),(.46,.61,.023),silk if yun else dark,foot,.006)
  paths('toe_stitch_'+side,[xz([(lx-.15,.12),(lx-.055,.19),(lx+.055,.19),(lx+.15,.12)],-.386)],.008,glow if rich or yun else shade,foot)
  if rich:
   bead('boot_gold_clasp_'+side,(lx,-.395,.17),(.055,.024,.046),brass,foot)
 # Crown ornaments and hair ribbons. Smaller original jewellery, never obscuring the face.
 if yun:
  for side in [-1,1]:
   x=.385*side
   # Former paired headband motifs are now made as standalone hairpin-end flowers above. 
   # A second delicate strand on the outer temple, attached to the ornament bone.
   bone='Ornament_L' if side>0 else 'Ornament_R'
   line=[(.35*side,-.18,2.66),(.462*side,-.225,2.60),(.495*side,-.196,2.47),(.49*side,-.19,2.36)]
   paths('temple_secondary_chain',[line],.004,silver,bone)
   for i in range(4):
    z=2.57-i*.055;bead('temple_seed_pearl',((.47+.01*i)*side,-.212,z),(.021,.022,.024),pearl,bone)
   bead('temple_amethyst_drop',(.49*side,-.191,2.345),(.039,.032,.065),jade,bone)
  # Gold bells are shaped and capped, not featureless wrist spheres.
  for j,x in enumerate([-.73,-.63,-.53]):
   bead('bell_crown',(x,-.239,1.062),(.042,.038,.042),brass,'Forearm_R')
   bead('bell_body',(x,-.259,1.009),(.092,.076,.083),brass,'Forearm_R')
   paths('bell_mouth',[arc(x,.981,.037,.010,-.293)],.006,dark,'Forearm_R')
   bead('bell_clapper',(x,-.275,.961),(.027,.024,.026),brass,'Forearm_R')
 elif not rich:
  # Plain hair stick with cloth wrap and a weathered bronze cap.
  p('wood_hair_stick',(0,.26,2.75),(.46,.035,.035),cord,'Head',.009)
  bead('hair_stick_cap',(.24,.26,2.75),(.048,.042,.042),brass,'Head')
  paths('hair_tie_stitch',[[(-.13,.113,2.68),(0,.105,2.70),(.13,.113,2.68)]],.007,glow,'Head')
 # Combine added geometry by rig attachment and material. This keeps the glTF
 # compact and avoids hundreds of extra draw calls while preserving skinning.
 groups={}
 for o in set(bpy.context.scene.objects)-existing:
  if o.type!='MESH' or not o.vertex_groups or not o.data.materials:continue
  key=(o.vertex_groups[0].name,o.data.materials[0].name);groups.setdefault(key,[]).append(o)
 for (bone,ma),objects in groups.items():
  bpy.ops.object.select_all(action='DESELECT')
  for o in objects:o.select_set(True)
  active=objects[0];bpy.context.view_layer.objects.active=active
  if len(objects)>1:bpy.ops.object.join()
  active.name='V16_Detail_'+bone+'_'+ma.replace(' ','_')

def flowing_skirt(rig,cloth,light,under,accent):
 # Continuous, pleated floor-length hanfu skirt. Each ring shares the same
 # leg weights on each side, gently blends at the front/back seams, and
 # follows the pelvis near the fitted waist. Separate layers have clearance.
 K=80
 def layer(name,profile,mat):
  verts=[];faces=[]
  for z,rx,ry in profile:
   d=(1.13-z)/1.0
   for j in range(K):
    a=2*math.pi*j/K
    pleat=1+(.014+.048*d)*math.cos(14*a)+.012*d*math.cos(28*a)
    verts.append((rx*math.cos(a)*pleat,ry*math.sin(a)*pleat+.032*d,z+.025*d*math.cos(4*a)))
  for i in range(len(profile)-1):
   for j in range(K):
    k=(j+1)%K;faces.append((i*K+j,(i+1)*K+j,(i+1)*K+k,i*K+k))
  me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
  o=bpy.data.objects.new('Mesh_'+name,me);bpy.context.collection.objects.link(o);me.materials.append(mat)
  for f in me.polygons:f.use_smooth=True
  groups={n:o.vertex_groups.new(name=n) for n in ['Pelvis','Leg_L','Leg_R','Shin_L','Shin_R']}
  for i,(z,rx,ry) in enumerate(profile):
   # Hem follows the shin; broad front/back panels blend both legs.
   def cl(x):return max(0,min(1,x))
   blend=cl((1.13-z)/.36);blend=blend*blend*(3-2*blend)
   shin=cl((.75-z)/.34);shin=shin*shin*(3-2*shin)
   for j in range(K):
    x=math.cos(2*math.pi*j/K);left=cl(.5+x*1.67);left=left*left*(3-2*left)
    weights=[1-blend,blend*(1-shin)*left,blend*(1-shin)*(1-left),blend*shin*left,blend*shin*(1-left)]
    for group,w in zip(groups.values(),weights):
     if w>1e-6:group.add([i*K+j],w,'REPLACE')
  mod=o.modifiers.new('Flowing skirt skin','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=True;o.parent=rig
  return o
 layer('V19_inner_skirt',[(1.12,.49,.307),(.97,.53,.35),(.78,.59,.40),(.60,.64,.44),(.42,.69,.49),(.24,.74,.52),(.13,.75,.54)],under)
 layer('V19_pleated_outer_skirt',[(1.13,.53,.355),(1.03,.56,.385),(.88,.60,.43),(.72,.66,.49),(.55,.72,.55),(.38,.79,.59),(.27,.81,.61)],cloth)
 layer('V19_lavender_hem',[(.43,.79,.592),(.38,.802,.602),(.27,.827,.624),(.218,.823,.621)],light)
 layer('V19_silver_piped_hem',[(.251,.833,.630),(.223,.835,.634),(.207,.826,.624)],accent)
 # The inner hem is exposed below the lavender outer layer, creating a
 # visible line of ivory silk; the shoes remain visible for lotus contact.

def person(n,rich=False,yun=False):
 clear()
 skin=material('warm skin',(.81,.59,.44),.68);hair=material('ink black hair',(.023,.030,.047) if not rich else (.019,.049,.088),.46);eye=material('ink eyes',(.013,.017,.025));white=material('eye whites',(.98,.96,.94));cloth=material('robe',(.025,.17,.40) if rich else (.115,.13,.235));light=material('lapel',(.15,.46,.66) if rich else (.30,.32,.48));edge=material('trim',(.76,.49,.14) if rich else (.37,.32,.40));pants=material('trousers',(.055,.075,.085));boot=material('boots',(.04,.035,.026));mud=material('wet mud',(.12,.083,.046))
 if yun:
  skin=material('porcelain warm skin',(.92,.74,.57),.67);cloth=material('moon-white silk',(.88,.91,.92),.48);light=material('pale blue silk',(.64,.70,.82),.50);edge=material('silver silk trim',(.64,.72,.84),.38,.25);pants=material('white inner robe',(.73,.83,.86),.60);boot=material('white embroidered shoes',(.90,.91,.86),.52);hair=material('silver white hair',(.78,.84,.94),.43)
 under=material('ivory inner robe',(.86,.88,.90),.61);accent=material('light woven piping',(.30,.66,.76) if rich else (.56,.60,.72) if yun else (.43,.49,.62),.57);gemmat=material('polished gemstone',(.24,.54,.61) if rich else (.40,.48,.70) if yun else (.29,.37,.45),.28,.18);silver=material('silver hair ornaments',(.77,.77,.85),.31,.4)
 a=bpy.data.armatures.new('Rig');r=bpy.data.objects.new('Rig',a);bpy.context.collection.objects.link(r);bpy.context.view_layer.objects.active=r;r.select_set(True);r.show_in_front=True;bpy.ops.object.mode_set(mode='EDIT')
 def b(n,h,t,p=None):
  z=a.edit_bones.new(n);z.head=h;z.tail=t
  if p:z.parent=a.edit_bones[p]
 b('Root',(0,0,0),(0,0,.3));b('Pelvis',(0,0,1.07),(0,0,1.31),'Root');b('Torso',(0,0,1.31),(0,0,1.96),'Pelvis');b('Head',(0,0,1.96),(0,0,2.67),'Torso')
 b('HairTail',(0,.24,2.66),(0,.43,1.60),'Head')
 if yun:
  b('Ornament_L',(.37,-.05,2.63),(.47,-.12,2.12),'Head');b('Ornament_R',(-.37,-.05,2.63),(-.47,-.12,2.12),'Head')
 for side,x in [('L',1),('R',-1)]:
  b('Arm_'+side,(.63*x,0,1.88),(.63*x,0,1.45),'Torso')
  b('Forearm_'+side,(.63*x,0,1.45),(.63*x,0,1.04),'Arm_'+side)
  b('Hand_'+side,(.63*x,0,1.04),(.63*x,0,.88),'Forearm_'+side)
  b('Leg_'+side,(.245*x,0,1.07),(.245*x,0,.60),'Pelvis')
  b('Shin_'+side,(.245*x,0,.60),(.245*x,0,.15),'Leg_'+side)
  b('Foot_'+side,(.245*x,0,.15),(.245*x,-.26,.15),'Shin_'+side)
 bpy.ops.object.mode_set(mode='OBJECT')
 def p(name,loc,dim,ma,bn,bev=.035,rot=None):return box(name,loc,dim,ma,bev,r,bn,rot)
 p('robe body',(0,0,1.60),(1.04,.59,.71),cloth,'Torso',.045)
 # Broad independent overlapping vest panels read well in 3D block silhouette.
 if rich:
  for side in [-1,1]:
   p('silk shoulder mantle',(side*.38,0,1.83),(.31,.66,.23),light,'Torso',.035,(0,side*.10,0))
 else:
  for side in [-1,1]:
   p('layered cloth shoulder',(side*.35,.008,1.86),(.34,.63,.15),light if yun else cloth,'Torso',.025)

 p('waist robe',(0,0,1.20),(1.00,.56,.25),cloth,'Pelvis',.055)
 # Cross collar, right-closing (右衽). Character faces -Y, so +X is
 # the wearer's left. The long outer left panel crosses toward -X.
 # The shorter right underlap ends beneath the long left lapel.
 # Fitted triangular inset of inner fabric instead of the old rectangular bib.
 v=[(-.253,-.317,1.935),(.253,-.317,1.935),(0,-.317,1.615),
    (-.253,-.290,1.935),(.253,-.290,1.935),(0,-.290,1.615)]
 f=[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]
 inset=bpy.data.meshes.new('V shaped inner collar');inset.from_pydata(v,[],f);inset.update()
 inset_o=bpy.data.objects.new('Mesh_inner V collar',inset);bpy.context.collection.objects.link(inset_o);inset_o.data.materials.append(under);bind(inset_o,r,'Torso')
 
 def collar_strip(name,a,b,width,y,ma):
  x=(a[0]+b[0])/2;z=(a[1]+b[1])/2
  dx=a[0]-b[0];dz=a[1]-b[1]
  p(name,(x,y,z),(width,.030,math.hypot(dx,dz)),ma,'Torso',.008,(0,math.atan2(dx,dz),0))
 # V21 upright collar: separate folded collar leaves, cool inner lining,
 # still below the jaw and under the existing right-closing lapel.
 if not yun:
  for side in [-1,1]:
   p('standing inner collar',(side*.151,-.22,1.916),(.16,.22,.210),under,'Torso',.018,(0,-side*.24,0))
   p('standing collar back',(side*.16,.04,1.91),(.14,.30,.19),light,'Torso',.018)
 collar_strip('right underlap',(-.25,1.93),(.025,1.64),.165,-.337,light)
 collar_strip('right underlap trim',(-.25,1.93),(.025,1.64),.043,-.358,edge)
 collar_strip('left outer lapel',(.25,1.93),(-.31,1.25),.18,-.374,light)
 collar_strip('left outer lapel trim',(.25,1.93),(-.31,1.25),.043,-.396,edge)
 p('waist sash',(0,0,1.16),(1.04,.62,.16),light if yun else cloth,'Pelvis')
 p('side sash fold',(.42,-.307,1.15),(.15,.075,.13),light,'Pelvis',.025)
 if rich:
  p('brocade belt front',(0,-.325,1.16),(.78,.055,.135),cloth,'Pelvis',.018)

 elif yun:
  p('violet waist silk',(0,-.329,1.16),(.83,.055,.11),light,'Pelvis',.016)


 cylinder_head(skin,r)
 # Hair cap and individual curved locks. Distinct silhouettes for Lu and Meng.
 shine=material('hair curved highlights',(.89,.93,.98) if yun else (.047,.062,.092) if not rich else (.036,.105,.175),.43)
 oval('hair cap',(0,.045,2.60),(.91,.713,.37),hair,r,'Head')
 oval('hair volume',(0,.075,2.62),(.89,.72,.35),hair,r,'Head')
 oval('hair back',(0,.19,2.44),(.87,.40,.60),hair,r,'Head')
 if yun:
  # Low crown with an original crescent pin and lilac jade ornaments.
  oval('folded crown knot',(.06,.18,2.82),(.39,.35,.25),hair,r,'Head')
  for side,x in [('L',1),('R',-1)]:
   lock('crown wave '+side,[(.06*x,.17,2.89),(.24*x,-.02,2.86),(.40*x,-.07,2.70),(.39*x,.12,2.61)],[.040,.090,.073,.003],[.035,.052,.048,.003],shine,r)
   lock('long hair '+side,[(.24*x,.19,2.69),(.43*x,.40,2.38),(.40*x,.43,1.87),(.31*x,.38,1.31)],[.11,.19,.14,.004],[.09,.12,.09,.003],hair,r,'HairTail')
   lock('loose back strand '+side,[(.07*x,.22,2.69),(.19*x,.45,2.39),(.24*x,.46,1.78),(.12*x,.43,1.40)],[.05,.11,.079,.003],[.04,.063,.05,.003],shine,r,'HairTail')
   lock('side swept fringe '+side,[(-.085*x,-.15,2.79),(.13*x,-.43,2.77),(.36*x,-.40,2.55),(.42*x,-.24,2.29)],[.04,.105,.108,.002],[.035,.050,.050,.002],hair,r)
   lock('front side strand '+side,[(.32*x,.04,2.65),(.47*x,-.23,2.49),(.45*x,-.22,2.25),(.44*x,-.12,1.90 if x<0 else 2.04)],[.05,.068,.06,.002],[.04,.06,.043,.002],shine,r)
   lock('flowing temple shoulder veil '+side,[(.32*x,.16,2.65),(.53*x,.24,2.40),(.58*x,.18,1.97),(.49*x,.13,1.36)],[.046,.09,.065,.002],[.040,.055,.043,.002],hair,r,'HairTail')
   # Fine hair ornament strands swing from their own bones.
   bone='Ornament_'+side
   thread('temple chain '+side,[(.34*x,-.15,2.66),(.456*x,-.29,2.51),(.475*x,-.255,2.18),(.465*x,-.20,1.97)],.0045,silver,r,bone)
   for zy in [2.50,2.40,2.29,2.16,2.04]:
    oval('lilac bead '+side,(.478*x,-.26 if zy>2.35 else -.247,zy),(.020,.016,.027),gemmat,r,bone)
   gem('pendant tip '+side,(.465*x,-.20,1.96),(.027,.020,.047),silver,r,bone)
  for j in range(3):
   lock('V21 silver swept hair fold '+str(j),[(-.23+j*.063,.03,2.77),(-.075+j*.07,-.41,2.84-j*.018),(.29+j*.026,-.41,2.63-j*.023),(.42,-.23,2.51-j*.044)],[.028,.087,.066,.002],[.023,.048,.033,.002],hair if j%2 else shine,r)
  # One horizontal silver pin, with the former paired floral designs flanking it;
  # no crescent band, central crown or draped headband.
  p('V30 silver hair pin',(0,.075,2.91),(.88,.035,.031),silver,'Head',.008)
  for side,label in [(-1,'R'),(1,'L')]:
   cx=.405*side;cy=.06;cz=2.91
   for j in range(3):
    ang=side*(.26+j*.55)
    points=[]
    for k in range(17):
     t=math.tau*k/16;u=.028*math.sin(t);v=.065*(1-math.cos(t))
     points.append((cx+u*math.cos(ang)+v*math.sin(ang),cy-.014,cz-u*math.sin(ang)+v*math.cos(ang)))
    thread('V30 silver pin flower '+label+' '+str(j),points,.007,silver,r,'Head')
   oval('V30 pin flower pearl '+label,(cx,cy-.029,cz),(.055,.048,.055),gemmat,r,'Head')
 elif rich:
  # Center-parted curtain bangs: three outward-swept tiers on each side.
  # The open center shows the fine linked forehead chain; eyes stay clear.
  gold=material('V30 polished gold hair jewellery',(.89,.59,.16),.32,.68)
  hair_shade=material('V30 deep blue hair shadow',(.026,.062,.12),.47)
  for side,label in [(-1,'R'),(1,'L')]:
   layers=[
    ([(.035*side,.00,2.79),(.14*side,-.43,2.87),(.25*side,-.44,2.61),(.48*side,-.30,2.38)],[.046,.106,.094,.002],[.028,.052,.060,.002],hair),
    ([(.095*side,.035,2.80),(.29*side,-.39,2.79),(.35*side,-.40,2.55),(.60*side,-.25,2.49)],[.043,.10,.081,.003],[.030,.051,.047,.002],shine),
    ([(.16*side,.06,2.78),(.35*side,-.28,2.73),(.39*side,-.32,2.56),(.57*side,-.22,2.59)],[.036,.081,.061,.002],[.024,.045,.045,.002],hair),
    ([(.045*side,-.02,2.80),(.17*side,-.38,2.88),(.20*side,-.42,2.65),(.35*side,-.385,2.51)],[.025,.038,.030,.002],[.018,.021,.019,.002],shine)]
   for j,(pts,width,depth,ma) in enumerate(layers):
    lock('V30 curtain fringe '+label+' '+str(j),pts,width,depth,ma,r)
   # Straight side lengths behind the shoulders and layered back hair.
   lock('V30 shoulder side lock '+label,[(.31*side,.14,2.70),(.47*side,.29,2.34),(.44*side,.39,1.70),(.31*side,.44,1.25)],[.092,.138,.112,.003],[.055,.084,.065,.002],hair,r,'HairTail')
   lock('V30 long side highlight '+label,[(.28*side,.21,2.65),(.37*side,.42,2.19),(.36*side,.48,1.63),(.26*side,.46,1.36)],[.047,.057,.044,.002],[.035,.039,.031,.002],shine,r,'HairTail')
  for i,x in enumerate([-.28,-.14,0,.14,.28]):
   lock('V30 long back '+str(i),[(x,.19,2.72),(x*1.12,.43,2.43),(x*.95,.46,1.65),(x*.75,.43,1.20+abs(x)*.50)],[.071,.113,.095,.003],[.048,.080,.068,.002],hair if i%2 else hair_shade,r,'HairTail')
  # High gathered ponytail: attached root, fabric tie, one gold stick.
  oval('V30 gathered ponytail base',(0,.27,2.85),(.34,.34,.29),hair,r,'Head')
  oval('V30 ponytail cloth tie',(0,.30,2.92),(.286,.29,.093),hair_shade,r,'Head')
  for i,x in enumerate([-.09,0,.09]):
   lock('V30 high ponytail '+str(i),[(x,.31,2.94),(x,.66,3.14),(x,.74,2.42),(x*.55,.57,1.40+abs(x)*.8)],[.048,.102,.085,.003],[.046,.085,.065,.002],hair if i%2 else shine,r,'HairTail')
  p('V30 gold ponytail hairpin',(0,.305,2.92),(.69,.031,.029),gold,'Head',.007)
  thread('V30 gold hairpin finial',[(.32,.305,2.92),(.40,.305,2.92),(.435,.305,2.954),(.408,.305,2.988)],.013,gold,r,'Head')
  # Actual small interlinked oval links, following the rounded forehead surface.
  for i in range(11):
   cx=(i-5)*.032
   cz=2.483+.027*(cx/.16)**2
   pts=[]
   for k in range(17):
    a=math.tau*k/16;xx=cx+.023*math.cos(a);zz=cz+(.010 if i%2==0 else .007)*math.sin(a)
    pts.append((xx,face_front(xx,zz)-.023-(.004*math.sin(a) if i%2 else 0),zz))
   thread('V30 forehead gold chain link '+str(i),pts,.0048,gold,r,'Head')
 else:
  # Simple swept shorter fringe and sturdy tied ponytail.
  oval('tied knot',(0,.21,2.77),(.30,.33,.24),hair,r,'Head')
  oval('dark cloth hair tie',(0,.25,2.68),(.28,.27,.09),light,r,'Head')
  swept=[
   ([(-.22,.08,2.78),(-.17,-.15,2.88),(.09,-.40,2.67),(.35,-.36,2.51)],[.068,.105,.064,.002]),
   ([(-.27,.00,2.76),(-.22,-.24,2.78),(-.03,-.40,2.64),(.17,-.37,2.51)],[.045,.085,.058,.002]),
   ([(-.33,.02,2.71),(-.39,-.27,2.70),(-.28,-.37,2.54),(-.22,-.33,2.42)],[.042,.070,.05,.002]),
   ([(.17,.10,2.77),(.38,-.10,2.70),(.42,-.25,2.53),(.38,-.17,2.36)],[.034,.071,.045,.002])]
  for i,(points,widths) in enumerate(swept):
   lock('traveller side swept fringe '+str(i),points,widths,[.030,.045,.039,.002],shine if i%2==0 else hair,r)
  lock('V21 swept sharp crown tuft',[(-.30,.10,2.72),(-.45,-.07,2.78),(-.39,-.35,2.62),(-.49,-.31,2.65)],[.04,.082,.061,.002],[.03,.049,.035,.002],hair,r)
  lock('V21 sweeping pointed fringe',[(-.18,-.16,2.80),(.02,-.43,2.79),(.22,-.44,2.61),(.30,-.35,2.47)],[.039,.08,.044,.002],[.028,.045,.034,.002],hair,r)
  tailtip=material('warm black hair tips',(.15,.10,.065),.47)
  for x in [-.075,.075]:
   lock('tied ponytail '+str(x),[(x,.25,2.71),(x,.49,2.68),(x,.55,2.22),(x*.5,.44,1.70)],[.06,.097,.075,.003],[.05,.075,.06,.003],hair,r,'HairTail')
  for x in [-.068,.068]:
   lock('V21 ponytail warm tapered ends',[(x,.47,2.34),(x,.54,2.10),(x*.9,.51,1.86),(x*.45,.44,1.64)],[.052,.063,.052,.002],[.045,.053,.043,.002],tailtip,r,'HairTail')
 for side,x in [('L',1),('R',-1)]:
  oval('side hair '+side,(.385*x,.065,2.47),(.16,.41,.39),hair,r,'Head')
  oval('ear '+side,(.414*x,-.015,2.24),(.11,.19,.17),skin,r,'Head')
  lock('temple '+side,[(.32*x,.04,2.70),(.46*x,-.14,2.65),(.46*x,-.24,2.46),(.41*x,-.20,2.28)],[.08,.11,.07,.003],[.065,.085,.06,.003],hair,r)
  lock('layered temple '+side,[(.27*x,.075,2.75),(.47*x,.02,2.64),(.48*x,-.10,2.48),(.435*x,-.15,2.37)],[.05,.075,.06,.003],[.035,.052,.04,.002],shine,r)
  # Neutral anime-shaped eyes as curved surface patches; the webpage hides
  # these and draws its animated face decal over the same cylindrical surface.
  def patch(name,points,ma,offset):
   cx=sum(v[0] for v in points)/len(points);cz=sum(v[1] for v in points)/len(points)
   vv=[(cx,face_front(cx,cz)-offset,cz)]+[(xx,face_front(xx,zz)-offset,zz) for xx,zz in points]
   f=[(0,i+1,(i+1)%len(points)+1) for i in range(len(points))]
   mesh=bpy.data.meshes.new(name);mesh.from_pydata(vv,[],f);mesh.update()
   o=bpy.data.objects.new('Mesh_FacePreview_'+name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(ma);bind(o,r,'Head')
  # V21 neutral eye geometry follows the exact same silhouette system as faces.js.
  # Pixel-like side-local coordinates, mapped to the rounded head surface.
  w,h,tilt,rx,ry=(73,54,9,30,39) if yun else (71,50,5,29,37) if rich else (69,45,9,27,33)
  h*=.93 if yun else .98;iy=191+tilt*.64;oy=191-tilt
  iris=material('neutral iris '+side,(.35,.62,.88) if yun else (.045,.215,.58) if rich else (.30,.12,.043),.45)
  iris_hi=material('neutral iris highlight '+side,(.69,.85,.98) if yun else (.28,.57,.86) if rich else (.55,.29,.13),.45)
  shadow=material('neutral iris upper shadow '+side,(.12,.25,.43) if yun else (.025,.08,.24) if rich else (.10,.035,.018),.52)
  def cv(u,v):return ((x*99+x*u)*.72/512,2.55-v*.57/512)
  def bez(a,b,c,d,N=22):
   return [tuple((1-t)**3*a[k]+3*(1-t)**2*t*b[k]+3*(1-t)*t*t*c[k]+t**3*d[k] for k in range(2)) for t in [j/N for j in range(N+1)]]
  top=bez((-w,iy),(-w*.56,191-h*.78),(w*.38,191-h*1.04),(w,oy))
  bot=bez((w,oy),(w*.58,191+h*.68),(-w*.44,191+h*.77),(-w,iy))
  aperture=top+bot[1:-1]
  def draw(n,points,ma,offset):patch(n+'_'+side,[cv(*v) for v in points],ma,offset)
  def circle(cx,cy,r1,r2):return [(cx+r1*math.cos(k*math.tau/64),cy+r2*math.sin(k*math.tau/64)) for k in range(64)]
  def clip(poly):
   # Clip each iris layer against the convex eye aperture.
   for a,b in zip(aperture,aperture[1:]+aperture[:1]):
    if not poly:break
    def f(p):return (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
    out=[];prev=poly[-1];fp=f(prev)
    for q in poly:
     fq=f(q)
     if (fq>=0)!=(fp>=0):
      t=fp/(fp-fq);out.append((prev[0]+t*(q[0]-prev[0]),prev[1]+t*(q[1]-prev[1])))
     if fq>=0:out.append(q)
     prev,fp=q,fq
    poly=out
   return poly
  def eye_disc(n,cx,cy,a,b,ma,off):
   q=clip(circle(cx,cy,a,b))
   if len(q)>2:draw(n,q,ma,off)
  draw('white',aperture,white,.012)
  eye_disc('iris_rim',0,188,rx,ry,eye,.015)
  eye_disc('iris',0,189,rx*.86,ry*.94,iris,.017)
  eye_disc('iris_lower',0,201,rx*.70,ry*.53,iris_hi,.019)
  eye_disc('iris_upper',0,173,rx*.8,ry*.51,shadow,.020)
  eye_disc('pupil',0,186,rx*.44,ry*.64,eye,.022)
  eye_disc('glint',-rx*.32,188-ry*.38,6.5,8.1,white,.025)
  eye_disc('glint_small',rx*.39,188+ry*.37,3,3.8,white,.025)
  def line_patch(n,pts,width,ma,off):
   for j in range(len(pts)-1):
    a,b=pts[j:j+2];dx=b[0]-a[0];dy=b[1]-a[1];ll=math.hypot(dx,dy) or 1
    scale=width[j] if isinstance(width,list) else width;nx=-dy/ll*scale;ny=dx/ll*scale
    draw(n+str(j),[(a[0]+nx,a[1]+ny),(b[0]+nx,b[1]+ny),(b[0]-nx,b[1]-ny),(a[0]-nx,a[1]-ny)],ma,off)
  # Taper at inner corner, heavier outer third, lifted wing.
  line_patch('eyeliner',top,[1.2+4.6*math.sin(math.pi*j/(len(top)-1))+1.2*j/(len(top)-1) for j in range(len(top))],eye,.027)
  draw('wing',[(w-14,oy-9),(w+(15 if yun else 9),oy-(12 if yun else 6)),(w,oy+2),(w-14,oy-4)],eye,.028)
  line_patch('lower_lid',bot[:9],1.2,eye,.025)
  line_patch('inner_lid',bot[-5:],.85,eye,.025)
  for j in range(3 if yun else 1):
   u=w*(.69+j*.13);z=191-h*(.58-j*.19)
   draw('lash'+str(j),[(u-5,z+5),(u+5,z-3),(u+(16 if yun else 10),z-(14 if yun else 7)),(u+5,z+4)],eye,.03)
  browtop=bez((-w-1,115),(-w*.55,91),(w*.28,91),(w+5,109))
  browbot=bez((w+5,109),(w*.31,103),(-w*.53,104),(-w-1,123))
  draw('brow',browtop+browbot[1:-1],eye if yun else hair,.016)

 if yun:
  mark=material('forehead seal steel blue',(.12,.22,.34),.63)
  patch('forehead_seal',[(0,2.503),(.0045,2.489),(.006,2.440),(.004,2.413),(0,2.408),(-.004,2.413),(-.006,2.440),(-.0045,2.489)],mark,.014)
 # The neutral mouth is a small composed smile rather than a rigid dash.
 thread('FacePreview_mouth',[(-.046,face_front(-.046,2.146)-.012,2.146),(0,face_front(0,2.135 if rich else 2.142 if yun else 2.139)-.012,2.135 if rich else 2.142 if yun else 2.139),(.046,face_front(.046,2.147)-.012,2.147)],.005,eye,r,'Head')
 # Merge neutral face liner/lid strokes by side and material, while retaining
 # named static iris, seal, brow and mouth objects for direct Blender editing.
 for side in ['L','R']:
  candidates=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.name.startswith(('Mesh_FacePreview_eyeliner','Mesh_FacePreview_lower_lid','Mesh_FacePreview_inner_lid')) and o.name.endswith('_'+side)]
  if candidates:
   bpy.ops.object.select_all(action='DESELECT')
   for o in candidates:o.select_set(True)
   bpy.context.view_layer.objects.active=candidates[0];bpy.ops.object.join()
   bpy.context.object.name='Mesh_FacePreview_tapered_liner_'+side
 for side,x in [('L',1),('R',-1)]:
  armx=.63*x
  soft_limb('flex sleeve '+side,armx,[(1.94,.145,.225),(1.89,.202,.265),(1.77,.201,.27),(1.58,.191,.245),(1.51,.17,.212),(1.45,.17,.211),(1.39,.17,.215),(1.31,.177,.23),(1.15,.19,.247),(1.07,.17,.224)],1.45,'Arm_'+side,'Forearm_'+side,under if rich else cloth,r)
  if rich:
   p('contrasting ivory sleeve lining '+side,(armx,0,1.19),(.386,.51,.25),under,'Forearm_'+side,.028)
  elif yun:
   p('lavender cuff lining '+side,(armx,0,1.16),(.381,.51,.16),light,'Forearm_'+side,.024)
  else:
   p('travel cuff binding '+side,(armx,0,1.17),(.38,.50,.17),light,'Forearm_'+side,.021)
  p('cuff '+side,(armx,0,1.09),(.392,.52,.105),light if yun else edge if rich else cloth,'Forearm_'+side,.02)
  p('cuff silk band '+side,(armx,0,1.155),(.40,.53,.042),accent,'Forearm_'+side,.008)
  p('hand '+side,(armx,0,.965),(.34,.38,.22),skin,'Hand_'+side,.037)
  p('thumb '+side,(armx-.145*x,-.075,.99),(.085,.16,.12),skin,'Hand_'+side,.028)
  legx=.245*x
  soft_limb('flex trouser '+side,legx,[(1.08,.19,.23),(1.02,.225,.245),(.84,.217,.23),(.70,.202,.214),(.65,.194,.201),(.60,.190,.201),(.54,.191,.20),(.47,.196,.209),(.31,.20,.21),(.19,.17,.18)],.60,'Leg_'+side,'Shin_'+side,pants,r)
  if not yun:p('robe skirt '+side,(legx,0,.92),(.475,.52,.34),cloth,'Leg_'+side,.055)

  p('boot '+side,(legx,-.085,.145),(.45,.59,.27),boot,'Foot_'+side,.035)
  p('boot sole '+side,(legx,-.085,.031),(.455,.595,.053),light,'Foot_'+side,.013)
  if not rich and not yun:p('mud '+side,(legx,-.380,.095),(.36,.013,.10),mud,'Foot_'+side,.016)
 if yun:

  flowing_skirt(r,cloth,light,under,accent)
  p('white sash ribbon',(0,.315,.92),(.13,.055,.48),light,'Pelvis',.02)
 garment_details(r,rich,yun,cloth,light,edge,under,accent,gemmat,silver,hair)
 export(n)
if os.getenv('WENDOW_MENG_YUN_ONLY')=='1':
 person('meng_jingzhou',True);person('yun_zhi',False,True);raise SystemExit(0)
if os.getenv('WENDOW_YUN_ONLY')=='1':
 person('yun_zhi',False,True);raise SystemExit(0)
person('lu_yang');person('meng_jingzhou',True);person('yun_zhi',False,True)
if os.getenv('WENDOW_HEROES_ONLY')=='1': raise SystemExit(0)
clear()
wood=material('blue black lacquer',(.05,.105,.135),.43);wood2=material('warm cedar',(.35,.245,.15),.56);gold=material('brushed imperial brass',(.70,.48,.18),.35,.36);roof=material('deep blue glazed roof',(.027,.10,.16),.36,.18);cloth=material('brocade blue',(.038,.135,.235),.72);ivory=material('ivory lacquer panels',(.76,.73,.61),.56);bluegrey=material('grey blue panels',(.17,.30,.36),.48);silk=material('mist-blue curtain silk',(.54,.66,.73),.64);red=material('woven red carpet',(.30,.055,.038),.85);black=material('dark iron',(.045,.054,.06),.4,.7);lamp=material('paper lantern glow',(.99,.65,.24),.45,0,2.7);hide=material('pearl white coat',(.82,.84,.83),.45);white=material('warm ivory muzzle',(.69,.65,.61),.5);mane=material('silver mane',(.52,.63,.66),.33);mane2=material('silver white flowing strands',(.82,.88,.90),.4);scale=material('mystic pale jade scales',(.13,.53,.42),.25,.3,.32);eyes=material('dark horse eyes',(.012,.022,.025),.2);harness=material('deep jade leather',(.025,.13,.14),.44)
car=empty('Carriage',(0,0,0));horse=empty('Horse',(0,-3.9,0))
def c(n,l,d,m,b=.04,rot=None):return box(n,l,d,m,b,car,rot=rot)
# Cabin stretches rearward: keep front step interface, add real room for three adults.
c('chassis',(0,.64,.99),(2.24,4.40,.27),wood)
c('floor',(0,.64,1.28),(2.30,4.40,.24),wood2)
for x in [-1.06,1.06]:
 for y in [-1.35,2.64]:
  c('carved gold column',(x,y,2.76),(.18,.19,2.93),gold,.045)
  for z in [1.46,1.70,4.02]:c('column collar',(x,y,z),(.26,.27,.11),wood2,.025)
c('rear wall',(0,2.62,2.51),(2.13,.14,2.26),ivory)
c('left wall',(-1.07,.64,1.69),(.15,3.97,.59),ivory)
c('right wall',(1.07,1.17,1.69),(.15,3.18,.59),ivory)
# Hand-built window lattice, dark blue frame, ivory recessed panels, original geometric motifs.
for y in [-1.00,-.22,.56,1.34,2.12]:
 c('lacquer window post',(-1.07,y,2.97),(.12,.09,1.72),wood,.016)
 c('brass post inset',(-.998,y,2.97),(.022,.035,1.61),gold,.005)
for z in [2.18,3.78]:
 c('window horizontal sill',(-1.08,.64,z),(.19,3.98,.16),wood,.02)
 c('brass sill inlay',(-.970,.64,z),(.023,3.86,.035),gold,.007)
for y in [-.61,.17,.95,1.73]:
 for z in [2.48,2.84,3.20,3.56]:
  c('window lattice rail',(-1.08,y,z),(.047,.68,.042),bluegrey,.007)
 c('window center mullion',(-1.08,y,2.97),(.057,.042,1.55),bluegrey,.007)
 # Lower panel with layered inset frame, including the exterior side.
 for sx in [-1,1]:
  c('inset blue frame',(-1.07+sx*.083,y,1.70),(.035,.68,.44),wood,.012)
  c('inset ivory panel',(-1.07+sx*.106,y,1.70),(.035,.56,.32),ivory,.014)
  c('inset brass diamond',(-1.07+sx*.128,y,1.70),(.018,.105,.105),gold,.007,(math.pi/4,0,0))
for y in [-.32,.58,1.48,2.22]:
 c('near wall frame',(1.154,y,1.70),(.045,.67,.43),wood,.014)
 c('near wall panel',(1.182,y,1.70),(.025,.54,.31),bluegrey,.013)
 c('near wall brass diamond',(1.201,y,1.70),(.02,.105,.105),gold,.007,(math.pi/4,0,0))
for z in [1.95,3.75]:
 c('rear crossbeam',(0,2.54,z),(2.14,.12,.12),wood,.016)
for x in [-.72,0,.72]:
 c('rear frame vertical',(x,2.53,3.02),(.07,.11,1.44),wood,.009)
for x in [-.36,.36]:
 for z in [2.81,3.14,3.47]:
  c('rear wood glazing bars',(x,2.52,z),(.68,.075,.036),bluegrey,.006)
# Small fabric swags on the far windows, kept clear of the actors and camera.
for y in [-1.22,2.37]:
 for j in range(5):
  c('far curtain pleat',(-.96+math.sin(j*1.3)*.032,y+(j-2)*.053,3.05),(.068,.08,1.36),silk,.028,(.05*(j-2),0,0))
 c('curtain tie',(-.90,y,2.74),(.04,.32,.055),gold,.012)
for x in [-1.06,1.06]:
 c('side brass rail',(x,.64,1.99),(.12,3.98,.085),gold,.02)
# Three seating zones: front, rear, and far-side bench.
c('front bench',(0,-1.13,1.93),(2.05,.57,.30),wood2)
c('front cushion',(0,-1.13,2.105),(1.91,.54,.10),cloth,.04)
c('rear bench',(0,2.13,1.93),(2.05,.68,.30),wood2)
c('rear cushion',(0,2.13,2.105),(1.93,.64,.10),cloth,.04)
c('side bench',(-.87,.52,1.93),(.47,1.69,.30),wood2)
c('side cushion',(-.87,.52,2.105),(.46,1.59,.10),cloth,.04)
c('rear back cushion',(0,2.52,2.57),(1.83,.18,.65),cloth,.06)
c('front back cushion',(0,-1.42,2.51),(1.83,.14,.54),cloth,.05)
for i in range(13):c('floor plank',(0,-1.37+i*.33,1.41),(2.26,.315,.035),wood2,.008)
c('carpet',(0,.65,1.447),(1.26,2.58,.026),red,.012)
for x in [-.58,.58]:c('carpet trim',(x,.65,1.463),(.055,2.50,.01),gold,.005)
for y in [-.57,1.87]:c('carpet trim',(0,y,1.463),(1.21,.055,.01),gold,.005)
# Elegant roof with tiered eaves and upward-turned corner finials.
c('roof underside',(0,.64,4.19),(2.68,4.72,.20),roof,.05)
for x in [-.67,.67]:
 c('sloped roof',(x,.64,4.41),(1.57,4.80,.24),roof,.045,(0,.24*(1 if x>0 else -1),0))
 for y in [-1.70,2.98]:
  c('upturned eave',(x,y,4.40),(.72,.50,.18),roof,.06,(-.32 if y>0 else .32,0,0))
c('gilded ridge',(0,.64,4.64),(.27,4.97,.17),gold,.065)
for yy in [-1.45,-.85,-.25,.35,.95,1.55,2.15,2.75]:
 for x in [-.67,.67]:
  c('roof rib',(x,yy,4.55),(1.51,.055,.045),bluegrey,.012,(0,.24*(1 if x>0 else -1),0))
for x in [-1.04,1.04]:
 c('eave carved fascia',(x,.64,4.08),(.12,3.95,.17),wood,.024)
 for yy in [-1.00,-.22,.56,1.34,2.12]:
  c('eave brass seal',(x,yy,4.08),(.145,.12,.12),gold,.012,(math.pi/4,0,0))

for x in [-1.34,1.34]:
 c('long roof brass trim',(x,.64,4.28),(.10,4.80,.13),gold,.03)
 for y in [-1.42,2.65]:
  c('eave finial',(x,y,4.41),(.20,.20,.35),gold,.045)
  c('lantern',(x,y,3.63),(.34,.34,.48),lamp,.10);c('lantern cap',(x,y,3.91),(.42,.42,.10),gold,.02);c('lantern base',(x,y,3.35),(.42,.42,.09),gold,.02)
  c('lantern red tassel',(x,y,3.17),(.066,.066,.29),red,.022)
for y in [-.98,2.16]:
 for x in [-1.32,1.32]:
  wh=empty('Wheel_'+str(x)+'_'+str(y),(x,y,.66),car)
  cyl('rim',(x,y,.66),.68,.17,wood,'X',wh,32);cyl('wheel hub',(x*1.06,y,.66),.15,.27,gold,'X',wh)
  cyl('wheel carved face',(x*1.055,y,.66),.61,.04,wood2,'X',wh,32)
  for j in range(10):
   th=j*2*math.pi/10
   box('spoke',(x*1.085,y+.31*math.sin(th),.66+.31*math.cos(th)),(.052,.064,.60),gold,.01,wh,rot=(th,0,0))
for x in [-.69,.69]:c('hitch shaft',(x,-2.53,1.07),(.11,2.41,.12),wood)
c('upper step',(1.3,-.48,.82),(.66,.86,.13),wood2)
c('lower step',(1.77,-.48,.37),(.65,.86,.13),wood2)
for y in [-.84,-.12]:c('step support',(1.58,y,.57),(.12,.11,.68),gold,.025,(0,.35,0))
# Sculpted white spirit horse with four independently articulated knees and its own head pivot.
def h(n,l,d,m,b=.055,rot=None,parent=horse):return box(n,l,d,m,b,parent,rot=rot)
def hs(n,l,d,m,parent=horse,rot=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,location=l);o=bpy.context.object;o.name=n;o.dimensions=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if rot:o.rotation_euler=rot
 o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 bpy.context.view_layer.update();w=o.matrix_world.copy();o.parent=parent;o.matrix_world=w;return o
hs('large barrel',(0,-3.99,1.72),(1.14,2.05,1.06),hide)
hs('muscular chest',(0,-4.69,1.75),(.94,.93,1.09),hide)
hs('muscular croup',(0,-3.17,1.73),(1.11,.98,1.10),hide)
hs('arched neck',(0,-4.78,2.29),(.75,.76,1.64),hide,rot=(.39,0,0))
head=empty('HorseHeadPivot',(0,-5.04,2.89),horse)
hs('noble head',(0,-5.33,3.03),(.70,.97,.68),hide,head,rot=(.34,0,0))
hs('long face',(0,-5.65,2.80),(.58,.89,.59),hide,head,rot=(.53,0,0))
hs('ivory muzzle',(0,-5.94,2.58),(.59,.57,.37),white,head)
for x in [-.23,.23]:
 hs('ear',(x,-5.09,3.48),(.22,.24,.64),hide,head,rot=(.11,0,.14*(1 if x<0 else -1)))
 hs('ear inner',(x,-5.23,3.55),(.105,.055,.34),white,head)
for x in [-.333,.333]:
 hs('glossy eye',(x,-5.44,3.06),(.079,.20,.17),eyes,head)
 hs('eye sparkle',(x*1.10,-5.48,3.10),(.025,.055,.045),mane2,head)
 hs('nostril',(x*.80,-6.11,2.63),(.07,.095,.095),eyes,head,rot=(.12,0,0))
# Forehead scales and ornate harness: distinctive original spirit steed.
for j,(x,z) in enumerate([(0,3.22),(-.17,3.10),(.17,3.10),(0,2.98)]):
 h('jade forehead scale '+str(j),(x,-5.75,z),(.15,.085,.20),scale,.042,(.25,0,.25 if x>0 else -.25),head)
h('gold brow crest',(0,-5.66,3.34),(.40,.075,.115),gold,.03,(-.10,0,0),head)
for x in [-.32,.32]:
 h('bridle cheek',(x,-5.69,2.82),(.065,.085,.52),harness,.022,(.55,0,0),head)
 h('bridle stud',(x,-5.76,2.89),(.095,.085,.09),gold,.025,(-.18,0,0),head)
h('nose band',(0,-6.03,2.72),(.65,.07,.105),harness,.025,(.10,0,0),head)
h('nose band gold',(0,-6.08,2.72),(.25,.03,.06),gold,.014,(.10,0,0),head)
for j in range(8):
 hs('flowing silver mane',(0,-4.90+j*.095,3.10-j*.115),(.43,.48,.56),mane2 if j%3 else mane,horse,rot=(-.30,0,0))
for j in range(4):
 hs('silver forelock',((j-1.5)*.105,-5.53,3.37-j*.025),(.16,.52,.28),mane2,head,rot=(-.35,0,.26))
tail=empty('HorseTailPivot',(0,-3.07,1.91),horse)
for j in range(7):hs('flowing tail',(math.sin(j*.52)*.12,-2.9+j*.07,1.83-j*.19),(.30-j*.023,.47-j*.025,.56),mane2 if j%2 else mane,tail,rot=(-.36,0,.08))
h('saddle blanket',(0,-4.02,2.19),(1.12,.94,.13),harness,.045)
h('saddle trim',(0,-4.02,2.27),(1.10,.87,.075),gold,.027)
for x in [-.51,.51]:
 h('chest harness',(x,-4.67,1.91),(.10,.52,.13),harness,.03,(.14,0,0))
 h('chest gold buckle',(x,-4.86,1.94),(.14,.12,.16),gold,.03)
for x in [-.40,.40]:
 for y in [-4.64,-3.25]:
  tag=str(x)+'_'+str(y)
  pivot=empty('HoofLeg_'+tag,(x,y,1.48),horse)
  hs('upper leg',(x,y,1.15),(.36,.39,.80),hide,pivot)
  knee=empty('HoofKnee_'+tag,(x,y,.87),pivot)
  hs('fetlock',(x,y,.54),(.24,.26,.70),hide,knee)
  h('dark hoof',(x,y-.035,.16),(.28,.37,.28),black,.045,parent=knee)
export('carriage_horse')
